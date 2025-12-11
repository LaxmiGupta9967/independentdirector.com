
import React, { useState, useEffect } from 'react';
import { Director } from './types';
import { getDirectors, deleteDirector } from './services/directorService';
import HomePage from './pages/HomePage';
import DirectoryPage from './pages/DirectoryPage';
import DirectorDetailPage from './pages/DirectorDetailPage';
import Header from './components/Header';
import Spinner from './components/Spinner';
import VantaBackground from './components/VantaBackground';
import Footer from './components/Footer';
import LoginPage from './pages/LoginPage';
import DirectorRegistrationPage from './pages/DirectorRegistrationPage';
import ProfilePage from './pages/ProfilePage';
import { useAuth } from './context/AuthContext';
import Chatbot from './components/Chatbot';

type View = 'home' | 'directory' | 'detail' | 'login' | 'register' | 'profile';

const App: React.FC = () => {
    const [view, setView] = useState<View>('home');
    const [directors, setDirectors] = useState<Director[]>([]);
    const [filteredDirectors, setFilteredDirectors] = useState<Director[]>([]);
    const [selectedDirector, setSelectedDirector] = useState<Director | null>(null);
    const [directorToEdit, setDirectorToEdit] = useState<Director | null>(null);
    const [dataLoading, setDataLoading] = useState<boolean>(true);
    const [isChatbotOpen, setIsChatbotOpen] = useState(false);
    
    // Rename loading from AuthContext to authLoading to distinguish from data loading
    const { user, loading: authLoading } = useAuth();

    // Reload directors when a user adds themselves or on mount
    const fetchAllDirectors = async () => {
        try {
            setDataLoading(true);
            const allDirectors = await getDirectors();
            setDirectors(allDirectors);
            setFilteredDirectors(allDirectors);
        } catch (error) {
            console.error("Failed to fetch directors:", error);
        } finally {
            setDataLoading(false);
        }
    };

    useEffect(() => {
        fetchAllDirectors();
    }, []);

    // Redirect logic: If logged in and on login page, go home.
    useEffect(() => {
        if (!authLoading && user && view === 'login') {
            setView('home');
        }
    }, [user, view, authLoading]);

    const handleSearch = (query: string) => {
        if (!query) {
            setFilteredDirectors(directors);
            setView('directory');
            return;
        }
        setDataLoading(true);
        setView('directory');
        const lowerCaseQuery = query.toLowerCase();
        const results = directors.filter(d => 
            d.name.toLowerCase().includes(lowerCaseQuery) ||
            d.industry.toLowerCase().includes(lowerCaseQuery) ||
            d.description.toLowerCase().includes(lowerCaseQuery)
        );
        setFilteredDirectors(results);
        setDataLoading(false);
    };
    
    const handleSelectDirector = (id: string) => {
        const director = directors.find(d => d.id === id);
        if(director) {
            setSelectedDirector(director);
            setView('detail');
        }
    };

    // Direct handler for when we already have the director object (e.g. from ProfilePage)
    const handleViewDirector = (director: Director) => {
        setSelectedDirector(director);
        setView('detail');
    };

    const handleBackToDirectory = () => {
        setSelectedDirector(null);
        setView('directory');
    };
    
    const navigateHome = () => {
        setView('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    
    const navigateToDirectory = () => {
        setFilteredDirectors(directors);
        setView('directory');
    };

    const handleScrollToSection = (sectionId: string) => {
        setView('home');
        setTimeout(() => {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    const handleRegistrationSuccess = () => {
        setView('profile'); // Go back to profile after edit
        setDirectorToEdit(null);
        fetchAllDirectors(); // Refresh list
    };
    
    const handleEditProfile = (director: Director) => {
        setDirectorToEdit(director.id ? director : null); // Pass null if it's a new registration (empty object logic)
        setView('register');
    };

    const handleDeleteProfile = async () => {
        if (!user?.email) return;
        
        const confirmed = window.confirm("Are you sure you want to delete your directory profile? This action cannot be undone.");
        if (!confirmed) return;

        try {
            setDataLoading(true);
            await deleteDirector(user.email);
            await fetchAllDirectors(); // Refresh data immediately
            alert("Profile deleted successfully.");
            
            // If currently on profile page, trigger a re-render or just let the updated data flow down
            // The ProfilePage uses internal state for the profile, so we might want to force it to reload or just navigate.
            // Navigating to profile again is fine, the component will re-mount/update.
            if (view === 'profile') {
                setView('home'); // Briefly switch to reset or just let it update via props if we passed data down. 
                // Since ProfilePage fetches its own data on mount/update of user, we can just let it be, 
                // but forcing a fetch in App ensures the global list is correct.
                setTimeout(() => setView('profile'), 100);
            }
        } catch (error: any) {
            console.error("Failed to delete profile", error);
            alert("Failed to delete profile: " + (error.message || "Unknown error"));
        } finally {
            setDataLoading(false);
        }
    };


    const renderView = () => {
        // If viewing specific data driven pages, show spinner if data is loading
        if(dataLoading && view !== 'home' && view !== 'register' && view !== 'login' && view !== 'profile') {
            return <div className="flex justify-center items-center h-screen"><Spinner /></div>
        }

        switch (view) {
            case 'home':
                return <HomePage onSearch={handleSearch} onViewDirectory={navigateToDirectory} />;
            case 'directory':
                return <DirectoryPage directors={filteredDirectors} onSelectDirector={handleSelectDirector} onSearch={handleSearch}/>;
            case 'detail':
                if (selectedDirector) {
                    return <DirectorDetailPage director={selectedDirector} onBack={handleBackToDirectory} />;
                }
                return null;
            case 'login':
                return <LoginPage />;
            case 'register':
                return user ? (
                    <DirectorRegistrationPage 
                        onCancel={() => setView('profile')} 
                        onSuccess={handleRegistrationSuccess} 
                        initialData={directorToEdit}
                    />
                ) : (
                    <LoginPage />
                );
            case 'profile':
                return user ? (
                    <ProfilePage 
                        onEdit={handleEditProfile} 
                        onHome={navigateHome} 
                        onViewDetails={handleViewDirector}
                        onDeleteSuccess={handleRegistrationSuccess}
                    />
                ) : (
                    <LoginPage />
                );
            default:
                return <HomePage onSearch={handleSearch} onViewDirectory={navigateToDirectory} />;
        }
    };

    const appBgClass = (view === 'home' || view === 'login')
        ? 'bg-transparent' 
        : 'bg-[#0A192F]';

    // Global Auth Loading Spinner
    // If we are checking local storage, don't render the app yet to avoid flickering "Login" buttons.
    if (authLoading) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-[#0A192F]">
                <Spinner />
            </div>
        );
    }

    return (
        <div className={`transition-colors duration-300 ${appBgClass} text-white min-h-screen flex flex-col`}>
            {(view === 'home' || view === 'login') && <VantaBackground />}
            <Header 
                onHomeClick={navigateHome} 
                onDirectoryClick={navigateToDirectory}
                onAboutClick={() => handleScrollToSection('about')}
                onContactClick={() => handleScrollToSection('contact')}
                onLoginClick={() => setView('login')}
                onRegisterClick={() => setView('profile')}
                onLogoutClick={() => setView('home')}
                onDeleteProfile={handleDeleteProfile}
            />
            <main className="pt-20 relative z-10 flex-grow">
                {renderView()}
            </main>
            <Footer 
                 onHomeClick={navigateHome} 
                onDirectoryClick={navigateToDirectory}
                onAboutClick={() => handleScrollToSection('about')}
                onContactClick={() => handleScrollToSection('contact')}
            />
             {/* Floating Chat Button */}
            <button
                onClick={() => setIsChatbotOpen(true)}
                className="fixed bottom-6 right-6 p-4 rounded-full bg-gradient-to-r from-teal-500 to-blue-600 shadow-lg hover:shadow-2xl transform hover:scale-110 transition-all duration-300 z-40 group"
                aria-label="Open Chat Assistant"
            >
                <span className="absolute bottom-full right-0 mb-2 w-max px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    Ask AI Assistant
                </span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
            </button>
             <Chatbot isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} directors={directors} />
        </div>
    );
};

export default App;
