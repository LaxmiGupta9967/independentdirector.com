
export interface Director {
    id: string;
    name: string; // Full Name
    email?: string; // Used for profile identification
    industry: string;
    description: string;
    logoUrl: string;
    age?: number;
    dinNumber?: string;
    isCurrentDirector?: boolean;
    yearsOfExperience?: number; // Total Years of Experience as Independent Director
    sectorsServed?: string[];
    currentSectors?: string[];
    committeeCount?: number; // Member of Number of Committees
    subCommitteeCount?: number; // Member of Number of Sub-Committees
    isIODCertified?: boolean; // Certified Corporate Director from IOD
    iodCertificateUrl?: string; // Copy of IOD Certificate
    internationalBoards?: string[]; // Any International Companies You Are On Board
    litigationDetails?: string; // Any Litigation or Board Governance Enquiries
}

export interface ChatMessage {
    role: 'user' | 'model';
    parts: string;
}
