
import React, { createContext, useContext, useEffect, useState } from 'react';
import { loginUser, signupUser } from '../services/directorService';

// Simple user interface for our custom auth
export interface User {
    id: string;
    email: string;
    displayName: string;
    photoURL?: string; // Optional
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    loginWithEmail: (email: string, password: string) => Promise<void>;
    signupWithEmail: (email: string, password: string, name: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check local storage for existing session on mount
        const storedUser = localStorage.getItem('id_app_user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
            } catch (e) {
                console.error("Failed to parse user from storage");
                localStorage.removeItem('id_app_user');
            }
        }
        setLoading(false);
    }, []);

    const loginWithEmail = async (email: string, password: string) => {
        try {
            const result = await loginUser(email, password);
            // GAS backend returns { status, user: {id, email, name}, token }
            const userData: User = {
                id: result.user.id,
                email: result.user.email,
                displayName: result.user.name,
                photoURL: `https://ui-avatars.com/api/?name=${result.user.name}&background=random`
            };
            
            // Update State
            setUser(userData);
            
            // Save to Local Storage
            localStorage.setItem('id_app_user', JSON.stringify(userData));
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };

    const signupWithEmail = async (email: string, password: string, name: string) => {
        try {
            await signupUser(email, password, name);
            // After signup, automatically log the user in to get the correct user object and store it
            await loginWithEmail(email, password);
        } catch (error) {
            console.error("Signup failed", error);
            throw error;
        }
    };

    const logout = async () => {
        setUser(null);
        localStorage.removeItem('id_app_user');
    };

    return (
        <AuthContext.Provider value={{ user, loading, loginWithEmail, signupWithEmail, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
