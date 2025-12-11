
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Director } from '../types';
import { getDirectorByEmail } from '../services/directorService';
import DirectorCard from '../components/DirectorCard';
import Spinner from '../components/Spinner';

interface ProfilePageProps {
    onEdit: (director: Director) => void;
    onHome: () => void;
    onViewDetails: (director: Director) => void;
    onDeleteSuccess: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ onEdit, onHome, onViewDetails, onDeleteSuccess }) => {
    const { user, logout } = useAuth();
    const [directorProfile, setDirectorProfile] = useState<Director | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            if (!user?.email) return;
            try {
                const profile = await getDirectorByEmail(user.email);
                setDirectorProfile(profile || null);
            } catch (err) {
                console.error(err);
                setError('Failed to load profile.');
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [user?.email, onDeleteSuccess]); // Add onDeleteSuccess so it refreshes if deleted via header

    if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;

    const avatarUrl = user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}&background=random`;

    return (
        <div className="container mx-auto px-6 py-12 max-w-4xl">
             {/* User Header */}
             <div className="glass-card rounded-2xl p-8 mb-10 flex flex-col md:flex-row items-center gap-6 border-l-4 border-teal-500">
                <img 
                    src={avatarUrl} 
                    alt="User" 
                    className="w-24 h-24 rounded-full border-2 border-teal-400"
                />
                <div className="text-center md:text-left flex-1">
                    <h1 className="text-3xl font-bold text-white">{user?.displayName}</h1>
                    <p className="text-gray-400">{user?.email}</p>
                </div>
                 <button 
                    onClick={() => { logout(); onHome(); }}
                    className="px-4 py-2 border border-red-500/50 text-red-300 rounded-lg hover:bg-red-500/10 transition-colors"
                >
                    Logout
                </button>
             </div>

             <div className="mb-8">
                 <h2 className="text-2xl font-bold text-white mb-6 border-b border-gray-700 pb-2">Your Director Profile</h2>
                 
                 {directorProfile ? (
                     <div className="flex flex-col items-center">
                         <div className="w-full max-w-md">
                            {/* Pass a function that ignores the ID and sends the full profile object */}
                            <DirectorCard 
                                director={directorProfile} 
                                onSelect={() => onViewDetails(directorProfile)} 
                            />
                         </div>

                         <div className="flex gap-4 mt-8">
                             <button 
                                onClick={() => onEdit(directorProfile)}
                                className="px-8 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg shadow-lg transition-all transform hover:scale-105"
                             >
                                 Update Profile
                             </button>
                             {/* Delete Button Removed from here as requested */}
                         </div>
                     </div>
                 ) : (
                     <div className="text-center py-12 glass-card rounded-xl">
                         <p className="text-xl text-gray-300 mb-6">You have not registered as an Independent Director yet.</p>
                         <button 
                             onClick={() => onEdit({} as Director)} // Empty object signals new registration
                             className="px-8 py-3 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold rounded-lg shadow-lg hover:shadow-cyan-500/50 transition-all transform hover:scale-105"
                         >
                             Register Now
                         </button>
                     </div>
                 )}
             </div>
        </div>
    );
};

export default ProfilePage;
