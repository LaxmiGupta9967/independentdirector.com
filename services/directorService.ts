
import { Director } from '../types';

// Update this URL after you deploy the new script code provided in BACKEND_UPDATE.md
const API_URL = 'https://script.google.com/macros/s/AKfycbwkVbOmURYh80yyhslFxfhPnqzNJpsJdXxOxHYbNWU9stisW3Y7t3-56MU01v5MSQtTNA/exec';

const logDeploymentError = () => {
    console.error(
        'A "Failed to fetch" error usually indicates a CORS or deployment issue.\n' +
        '1. Ensure "Who has access" is "Anyone".\n' +
        '2. Create a NEW deployment after updating Code.gs.\n' +
        '3. Verify the API_URL matches the Web App URL.'
    );
}

const transformDirectorData = (director: any): Director => {
    const toArray = (value: any): string[] => {
        if (Array.isArray(value)) return value.map(String).filter(Boolean);
        if (value && typeof value === 'string') return value.split(/[,;]/).map(item => item.trim()).filter(Boolean);
        return [];
    };
    
    const toBoolean = (value: any): boolean | undefined => {
        if (value === undefined || value === null || value === '') return undefined;
        const s = String(value).toLowerCase().trim();
        return s === 'yes' || s === 'true';
    };

    const toNumber = (value: any): number | undefined => {
        if (!value) return undefined;
        const parsed = parseInt(String(value), 10);
        return isNaN(parsed) ? undefined : parsed;
    };

    // The backend uses keys like "Full Name", "DIN Number" etc.
    // We map them to our internal Director interface.
    return {
        id: String(director.id || director.ID || ''),
        name: director['Full Name'] || director.name || 'Unnamed Director',
        email: director['Email'] || director.email || undefined,
        industry: director.Industry || director.industry || 'N/A',
        description: director.Description || director.description || 'No description provided.',
        logoUrl: director.LogoURL || director.logoUrl || '',
        age: toNumber(director.Age),
        dinNumber: director['DIN Number'] || undefined,
        isCurrentDirector: toBoolean(director['Currently Serving as Independent Director']),
        yearsOfExperience: toNumber(director['Total Years of Experience as Independent Director']),
        sectorsServed: toArray(director['Sectors Served']),
        currentSectors: toArray(director['Current Sector(s) Serving']),
        committeeCount: toNumber(director['Member of Number of Committees']),
        subCommitteeCount: toNumber(director['Member of Number of Sub-Committees']),
        isIODCertified: toBoolean(director['Certified Corporate Director from IOD']),
        iodCertificateUrl: director['Copy of IOD Certificate'] || undefined,
        internationalBoards: toArray(director['Any International Companies You Are On Board']),
        litigationDetails: director['Any Litigation or Board Governance Enquiries (if any)'] || undefined,
    };
};

export const getDirectors = async (): Promise<Director[]> => {
    try {
        // Appending path=directors to match your GAS doGet logic
        const response = await fetch(`${API_URL}?path=directors`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const json = await response.json();
        
        let list: any[] = [];
        if (json.status === 'success' && Array.isArray(json.data)) {
            list = json.data;
        } else if (Array.isArray(json)) {
            list = json;
        }

        return list.map(transformDirectorData);
    } catch (error) {
        console.error("Error fetching directors:", error);
        logDeploymentError();
        return [];
    }
};

export const getDirectorById = async (id: string): Promise<Director | undefined> => {
    try {
        const response = await fetch(`${API_URL}?path=directors&id=${id}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const json = await response.json();
        if (json.status === 'success' && json.data) {
            return transformDirectorData(json.data);
        }
        return undefined;
    } catch (error) {
        console.error(`Error fetching director ${id}:`, error);
        return undefined;
    }
};

export const getDirectorByEmail = async (email: string): Promise<Director | undefined> => {
    try {
        // Since we don't have a specific backend endpoint for email, we fetch all and filter.
        const allDirectors = await getDirectors();
        return allDirectors.find(d => d.email?.toLowerCase() === email.toLowerCase());
    } catch (error) {
        console.error("Error fetching director by email:", error);
        return undefined;
    }
}

export const registerDirector = async (data: any): Promise<{status: string, message: string, action?: string}> => {
    try {
        // Encode URL parameters
        const emailParam = data.email ? encodeURIComponent(data.email) : '';
        
        // We send path in BODY as well as URL to ensure it survives redirects
        const response = await fetch(`${API_URL}?path=register_director&email=${emailParam}`, {
            method: 'POST',
            redirect: 'follow',
            body: JSON.stringify({ ...data, path: 'register_director' }),
            headers: {
                "Content-Type": "text/plain;charset=utf-8",
            },
        });
        
        const result = await response.json();
        if (result.status !== 'success') {
             throw new Error(result.message || 'Registration failed');
        }
        return result;
    } catch (error) {
        console.error('Error registering director:', error);
        throw error;
    }
};

export const deleteDirector = async (email: string): Promise<{status: string, message: string}> => {
    try {
        // CRITICAL FIX: Send email in URL params too. 
        // GAS sometimes drops the body on redirect, but URL params persist.
        const encodedEmail = encodeURIComponent(email);
        
        const response = await fetch(`${API_URL}?path=delete_director&email=${encodedEmail}`, {
            method: 'POST',
            redirect: 'follow',
            headers: {
                "Content-Type": "text/plain;charset=utf-8",
            },
            body: JSON.stringify({ email, path: 'delete_director' }),
        });
        
        const result = await response.json();
        if (result.status !== 'success') {
             throw new Error(result.message || 'Deletion failed');
        }
        return result;
    } catch (error) {
        console.error('Error deleting director:', error);
        throw error;
    }
};

// --- AUTHENTICATION API ---

export const loginUser = async (email: string, password: string): Promise<any> => {
    try {
        const response = await fetch(`${API_URL}?path=auth/login`, {
            method: 'POST',
            redirect: 'follow',
            body: JSON.stringify({ email, password, path: 'auth/login' }),
            headers: { "Content-Type": "text/plain;charset=utf-8" }
        });
        const result = await response.json();
        if (result.status !== 'success') throw new Error(result.message);
        return result;
    } catch (error) {
        throw error;
    }
};

export const signupUser = async (email: string, password: string, name: string): Promise<any> => {
    try {
        const response = await fetch(`${API_URL}?path=auth/signup`, {
            method: 'POST',
            redirect: 'follow',
            body: JSON.stringify({ email, password, name, path: 'auth/signup' }),
            headers: { "Content-Type": "text/plain;charset=utf-8" }
        });
        const result = await response.json();
        if (result.status !== 'success') throw new Error(result.message);
        return result;
    } catch (error) {
        throw error;
    }
};
