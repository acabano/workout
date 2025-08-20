
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import { User } from '../types';
import { APP_NAME } from '../constants';

export const AuthModal: React.FC = () => {
  const [username, setUsername] = useState('');
  const context = useContext(AppContext);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && context) {
      const user: User = { username: username.trim() };
      context.setCurrentUser(user); 
      navigate('/');
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-primary mb-8">{APP_NAME}</h2>
        <h3 className="text-xl font-semibold text-center text-gray-200 mb-6">Inserisci il Tuo Nome per Iniziare</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Il Tuo Nome"
            className="w-full p-3 mb-6 bg-gray-700 text-gray-100 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
            required
            aria-label="Il Tuo Nome"
          />
          <button
            type="submit"
            className="w-full bg-primary hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition-colors duration-150 ease-in-out"
          >
            Inizia a Tracciare
          </button>
        </form>
         <p className="text-xs text-gray-500 mt-6 text-center">
            I tuoi dati verranno salvati automaticamente in questo browser.
            <br/>
            Usa i pulsanti Importa/Esporta per fare un backup o spostarli.
        </p>
      </div>
    </div>
  );
};
