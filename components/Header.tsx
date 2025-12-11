
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
    onHomeClick: () => void;
    onDirectoryClick: () => void;
    onAboutClick: () => void;
    onContactClick: () => void;
    onLoginClick: () => void;
    onRegisterClick: () => void;
    onLogoutClick: () => void;
    onDeleteProfile?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
    onHomeClick, 
    onDirectoryClick, 
    onAboutClick, 
    onContactClick,
    onLoginClick,
    onRegisterClick,
    onLogoutClick,
    onDeleteProfile
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { user, logout } = useAuth();
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

    const handleLinkClick = (navFunction: () => void) => {
        navFunction();
        setIsMenuOpen(false);
    };

    const handleLogout = async () => {
        await logout();
        setIsProfileMenuOpen(false);
        onLogoutClick();
    };
    
    const handleDeleteClick = () => {
        if (onDeleteProfile) {
            onDeleteProfile();
            setIsProfileMenuOpen(false);
        }
    }

    const navButtonClasses = "font-semibold text-sm text-white bg-cyan-600 hover:bg-cyan-500 transition-colors duration-300 px-4 py-1.5 rounded-md shadow";
    const mobileNavButtonClasses = "w-full text-center py-2 font-semibold text-white bg-cyan-600 hover:bg-cyan-500 transition-colors duration-300 rounded-md shadow text-lg";

    // Generate avatar URL if user doesn't have one (common in custom auth)
    const avatarUrl = user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}&background=random`;

    return (
        <header className="fixed top-0 left-0 right-0 z-50 glass-card">
            <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                <div 
                    className="text-2xl font-bold cursor-pointer"
                    onClick={onHomeClick}
                >
                    <span className="text-blue-400">Independent</span>
                    <span className="text-teal-400">Director</span>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center space-x-4">
                    <button onClick={onHomeClick} className={navButtonClasses}>Home</button>
                    <button onClick={onDirectoryClick} className={navButtonClasses}>Directory</button>
                    <button onClick={onAboutClick} className={navButtonClasses}>About</button>
                    <button onClick={onContactClick} className={navButtonClasses}>Contact</button>
                    
                    {/* Profile Tab - Visible only when logged in */}
                    {user && (
                         <button 
                            onClick={onRegisterClick} 
                            className="font-semibold text-sm text-white bg-teal-600 hover:bg-teal-500 transition-colors duration-300 px-4 py-1.5 rounded-md shadow border border-teal-400/50"
                        >
                            My Profile
                        </button>
                    )}

                    {!user ? (
                        <button onClick={onLoginClick} className="font-semibold text-sm text-white bg-teal-500 hover:bg-teal-400 transition-colors duration-300 px-4 py-1.5 rounded-md shadow flex items-center gap-2">
                             Login
                        </button>
                    ) : (
                        <div className="relative">
                            <button 
                                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                className="flex items-center gap-2 text-white hover:text-teal-300 focus:outline-none bg-white/10 px-3 py-1 rounded-full border border-white/10"
                            >
                                <img 
                                    src={avatarUrl} 
                                    alt="User" 
                                    className="w-8 h-8 rounded-full border border-teal-500"
                                />
                                <span className="text-sm font-medium hidden lg:block pr-2">{user.displayName?.split(' ')[0]}</span>
                            </button>

                            {isProfileMenuOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-[#0A192F] border border-teal-500/30 rounded-lg shadow-xl py-2 z-50 glass-card">
                                    <div className="px-4 py-2 border-b border-white/10 mb-2">
                                        <p className="text-xs text-gray-400">Signed in as</p>
                                        <p className="text-sm text-white font-semibold truncate">{user.email}</p>
                                    </div>
                                    <button onClick={onRegisterClick} className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-white/10 transition-colors">
                                        My Profile
                                    </button>
                                     {/* Added Delete Profile Link here as requested */}
                                     {onDeleteProfile && (
                                        <button onClick={handleDeleteClick} className="block w-full text-left px-4 py-2 text-sm text-orange-400 hover:bg-orange-500/10 transition-colors">
                                            Delete Profile
                                        </button>
                                     )}
                                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Mobile Hamburger Button */}
                <div className="md:hidden flex items-center gap-4">
                     {user && (
                         <img 
                            src={avatarUrl} 
                            alt="User" 
                            className="w-8 h-8 rounded-full border border-teal-500"
                            onClick={() => setIsMenuOpen(!isMenuOpen)} 
                        />
                     )}
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="p-2 rounded-md text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-teal-500"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>
                    </button>
                </div>
            </nav>

            {/* Mobile Menu */}
            {isMenuOpen && (
                 <div className="md:hidden pb-4 px-6 absolute top-full left-0 right-0 glass-card border-t border-white/10">
                    <div className="flex flex-col items-center space-y-4 pt-4">
                        <button onClick={() => handleLinkClick(onHomeClick)} className={mobileNavButtonClasses}>Home</button>
                        <button onClick={() => handleLinkClick(onDirectoryClick)} className={mobileNavButtonClasses}>Directory</button>
                        <button onClick={() => handleLinkClick(onAboutClick)} className={mobileNavButtonClasses}>About</button>
                        <button onClick={() => handleLinkClick(onContactClick)} className={mobileNavButtonClasses}>Contact</button>
                        
                        {!user ? (
                             <button onClick={() => handleLinkClick(onLoginClick)} className="w-full text-center py-2 font-semibold text-white bg-teal-600 hover:bg-teal-500 transition-colors duration-300 rounded-md shadow text-lg">
                                Login
                             </button>
                        ) : (
                            <>
                                <button onClick={() => handleLinkClick(onRegisterClick)} className="w-full text-center py-2 font-semibold text-teal-300 border border-teal-500/50 hover:bg-teal-500/20 transition-colors duration-300 rounded-md shadow text-lg">
                                    My Profile
                                </button>
                                {onDeleteProfile && (
                                    <button onClick={() => {onDeleteProfile(); setIsMenuOpen(false);}} className="w-full text-center py-2 font-semibold text-orange-400 hover:bg-orange-500/10 transition-colors duration-300 rounded-md shadow text-lg">
                                        Delete Profile
                                    </button>
                                )}
                                <button onClick={handleLogout} className="w-full text-center py-2 font-semibold text-red-400 hover:bg-red-500/10 transition-colors duration-300 rounded-md shadow text-lg">
                                    Logout
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;
