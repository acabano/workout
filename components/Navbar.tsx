import React, { useContext, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import { APP_NAME } from '../constants';
import { CalendarIcon, ChartBarIcon, ClipboardIcon, LogoutIcon, PlusIcon } from './IconComponents'; // Assicurati che le icone necessarie siano importate

// Icone per Import/Export (esempio, puoi crearle in IconComponents.tsx)
const ExportIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75v6.75m0 0l-3-3m3 3l3-3m-8.25 6a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
  </svg>
);

const ImportIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9H9.75M9 19.5V12.75M12.75 12H9.75M12.75 12H15.75" />
  </svg>
);


export const Navbar: React.FC = () => {
  const context = useContext(AppContext);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogout = () => {
    if (context) {
      context.setCurrentUser(null);
      navigate('/auth');
    }
  };

  const handleExport = () => {
    context?.exportUserData();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      context?.importUserData(file);
      event.target.value = ''; // Resetta l'input file per permettere di ricaricare lo stesso file
    }
  };

  if (!context || !context.currentUser) {
    return null; 
  }

  return (
    <nav className="bg-gray-800 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold text-primary hover:text-blue-300 transition-colors">
            {APP_NAME}
          </Link>
          <div className="flex items-center space-x-2 md:space-x-4">
            <NavLink to="/" icon={<CalendarIcon className="w-5 h-5 md:mr-1" />}>
                <span className="hidden md:inline">Bacheca</span>
            </NavLink>
            <NavLink to="/create-template" icon={<PlusIcon className="w-5 h-5 md:mr-1" />}>
                 <span className="hidden md:inline">Nuovo Modello</span>
            </NavLink>
            <NavLink to="/stats" icon={<ChartBarIcon className="w-5 h-5 md:mr-1" />}>
                 <span className="hidden md:inline">Statistiche</span>
            </NavLink>
            <NavLink to="/info">
              <span className="hidden md:inline">Informazioni</span>
            </NavLink>
            
            <span className="text-gray-400 hidden md:inline">|</span>

            {/* Pulsanti Import/Export */}
            <button
              onClick={handleImportClick}
              title="Importa Dati da File JSON"
              className="flex items-center text-gray-300 hover:bg-gray-700 hover:text-white px-2 py-2 md:px-3 rounded-md text-sm font-medium transition-colors"
            >
              <ImportIcon className="w-5 h-5 md:mr-1" /> <span className="hidden md:inline">Importa</span>
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".json" 
                onChange={handleFileSelected} 
            />
            <button
              onClick={handleExport}
              title="Esporta Dati in File JSON"
              className="flex items-center text-gray-300 hover:bg-gray-700 hover:text-white px-2 py-2 md:px-3 rounded-md text-sm font-medium transition-colors"
            >
              <ExportIcon className="w-5 h-5 md:mr-1" /> <span className="hidden md:inline">Esporta</span>
            </button>

            <span className="text-gray-400">|</span>
            <span className="text-sm hidden lg:inline">Ciao, {context.currentUser.username}</span>
            <button
              onClick={handleLogout}
              className="flex items-center bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-3 rounded-md transition-colors text-sm"
            >
              <LogoutIcon className="w-5 h-5 mr-1" />
              <span className="hidden sm:inline">Esci</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

interface NavLinkProps {
  to: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

const NavLink: React.FC<NavLinkProps> = ({ to, children, icon }) => (
  <Link 
    to={to} 
    className="flex items-center text-gray-300 hover:bg-gray-700 hover:text-white px-2 py-2 md:px-3 rounded-md text-sm font-medium transition-colors"
  >
    {icon}
    {children}
  </Link>
);
