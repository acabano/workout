import React, { useState, createContext, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { User, WorkoutTemplate, LoggedWorkout, Exercise } from './types';
import { Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { Dashboard } from './components/Dashboard';
import { WorkoutTemplateForm } from './components/WorkoutTemplateForm';
import { LogWorkoutForm } from './components/LogWorkoutForm';
import { StatsView } from './components/StatsView';
import { WorkoutService } from './services/workoutService';
import { ViewTemplateDetail } from './components/ViewTemplateDetail';
import { AIWorkoutGenerator } from './components/AIWorkoutGenerator';
import { ViewLoggedWorkout } from './components/ViewLoggedWorkout';
import InfoSection from './components/InfoSection';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  templates: WorkoutTemplate[];
  addTemplate: (template: WorkoutTemplate) => void;
  updateTemplate: (template: WorkoutTemplate) => void;
  deleteTemplate: (templateId: string) => void;
  duplicateTemplate: (templateId: string) => string | undefined;
  reorderTemplates: (reorderedTemplates: WorkoutTemplate[]) => void;
  getTemplateById: (id: string) => WorkoutTemplate | undefined;
  loggedWorkouts: LoggedWorkout[];
  addLoggedWorkout: (log: LoggedWorkout) => void;
  updateLoggedWorkout: (log: LoggedWorkout) => void;
  deleteLoggedWorkout: (logId: string) => void;
  getLoggedWorkoutById: (id: string) => LoggedWorkout | undefined;
  exportUserData: () => void;
  importUserData: (file: File) => void;
}

export const AppContext = createContext<AppContextType | null>(null);

const App: React.FC = () => {
  const [currentUser, setCurrentUserInternal] = useState<User | null>(null);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [loggedWorkouts, setLoggedWorkouts] = useState<LoggedWorkout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Funzione centralizzata per caricare i dati dell'utente dal localStorage
  const loadUserData = useCallback((username: string) => {
    const savedDataJson = localStorage.getItem(`gymAppData_${username}`);
    if (savedDataJson) {
      try {
        const savedData = JSON.parse(savedDataJson);
        // Applica migrazione dei dati dal vecchio formato weight al nuovo formato weight1/weight2
        const migratedTemplates = migrateWeightData(savedData.templates || []);
        const migratedLoggedWorkouts = migrateWeightData(savedData.loggedWorkouts || []);
        
        setTemplates(migratedTemplates);
        setLoggedWorkouts(migratedLoggedWorkouts.sort((a: LoggedWorkout, b: LoggedWorkout) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        console.log(`Dati per l'utente ${username} caricati da localStorage e migrati al nuovo formato.`);
      } catch (e) {
        console.error("Dati locali corrotti, inizio con uno stato pulito.", e);
        setTemplates([]);
        setLoggedWorkouts([]);
      }
    } else {
      // Nessun dato trovato, inizia sessione pulita
      setTemplates([]);
      setLoggedWorkouts([]);
    }
  }, []);

  // Effetto di caricamento iniziale: controlla se c'è un utente in sessionStorage
  useEffect(() => {
    const storedUserJson = sessionStorage.getItem('gymAppUser');
    if (storedUserJson) {
      try {
        const storedUser = JSON.parse(storedUserJson);
        if (storedUser && storedUser.username) {
          setCurrentUserInternal({ username: storedUser.username });
          loadUserData(storedUser.username);
        }
      } catch (e) {
        sessionStorage.removeItem('gymAppUser');
      }
    }
    setIsLoading(false);
  }, [loadUserData]);

  // Effetto per salvare automaticamente i dati in localStorage ogni volta che cambiano
  useEffect(() => {
    if (currentUser && !isLoading) {
      const dataToSave = { templates, loggedWorkouts };
      localStorage.setItem(`gymAppData_${currentUser.username}`, JSON.stringify(dataToSave));
    }
  }, [templates, loggedWorkouts, currentUser, isLoading]);

  // Gestisce il login/logout dell'utente
  const setCurrentUser = useCallback((user: User | null) => {
    setCurrentUserInternal(user);
    if (user) {
      sessionStorage.setItem('gymAppUser', JSON.stringify(user));
      loadUserData(user.username); // Carica i dati dell'utente al login
    } else {
      // Pulisce tutto al logout
      sessionStorage.removeItem('gymAppUser');
      setTemplates([]);
      setLoggedWorkouts([]);
    }
  }, [loadUserData]);
  
  // Gestione reindirizzamenti
   useEffect(() => {
    if (!isLoading && !currentUser && location.pathname !== '/auth') {
      navigate('/auth', { replace: true });
    } else if (!isLoading && currentUser && location.pathname === '/auth') {
      navigate('/', { replace: true });
    }
  }, [currentUser, isLoading, location.pathname, navigate]);


  const addTemplate = (template: WorkoutTemplate) => {
    const newTemplateWithDefaults = { 
      ...template, 
      isDisabled: false,
      order: templates.length // Aggiungi il nuovo template alla fine
    };
    setTemplates(prev => [...prev, newTemplateWithDefaults]);
  };

  const updateTemplate = (updatedTemplate: WorkoutTemplate) => {
    setTemplates(prev => prev.map(t => t.id === updatedTemplate.id ? updatedTemplate : t));
  };
  
  const deleteTemplate = (templateId: string) => {
    setTemplates(prev => prev.filter(t => t.id !== templateId));
  };
  
  const duplicateTemplate = (templateId: string): string | undefined => {
    const templateToClone = templates.find(t => t.id === templateId);
    if (!templateToClone) return undefined;

    const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);
    
    const clonedTemplate = JSON.parse(JSON.stringify(templateToClone));

    let newName = `${templateToClone.name} (Copia)`;
    let counter = 2;
    while (templates.some(t => t.name === newName)) {
        newName = `${templateToClone.name} (Copia ${counter})`;
        counter++;
    }

    const newTemplate: WorkoutTemplate = {
        ...clonedTemplate,
        id: generateId(),
        name: newName,
        isDisabled: false,
        order: templates.length, // Aggiungi il duplicato alla fine
        exercises: clonedTemplate.exercises.map((ex: Exercise) => ({
            ...ex,
            id: generateId(),
            setDetails: (ex.setDetails || []).map((sd: any) => ({
                ...sd,
                id: generateId(),
                // Migrazione automatica: se esiste weight ma non weight1/weight2, copia weight in weight1
                weight1: sd.weight1 !== undefined ? sd.weight1 : (sd.weight !== undefined ? sd.weight : undefined),
                weight2: sd.weight2 !== undefined ? sd.weight2 : undefined
            }))
        }))
    };
    
    setTemplates(prev => [...prev, newTemplate]);
    return newTemplate.id;
  };

  const reorderTemplates = (reorderedTemplates: WorkoutTemplate[]) => {
    setTemplates(reorderedTemplates);
  };


  const addLoggedWorkout = (log: LoggedWorkout) => {
    setLoggedWorkouts(prev => [...prev, log].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const updateLoggedWorkout = (updatedLog: LoggedWorkout) => {
     setLoggedWorkouts(prev => prev.map(l => l.id === updatedLog.id ? updatedLog : l).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const deleteLoggedWorkout = (logId: string) => {
    setLoggedWorkouts(prev => prev.filter(l => l.id !== logId));
  };
  
  const getTemplateById = (id: string): WorkoutTemplate | undefined => {
    return templates.find(t => t.id === id);
  };

  const getLoggedWorkoutById = (id:string): LoggedWorkout | undefined => {
    return loggedWorkouts.find(l => l.id === id);
  };

  // Funzione per migrare i dati dal vecchio formato weight al nuovo formato weight1/weight2
  const migrateWeightData = (data: any): any => {
    if (Array.isArray(data)) {
      return data.map((item, index) => {
        const migrated = migrateWeightData(item);
        // Aggiungi campo order se non esiste (per i template)
        if (migrated && typeof migrated === 'object' && migrated.id && migrated.name && migrated.exercises) {
          migrated.order = migrated.order !== undefined ? migrated.order : index;
        }
        return migrated;
      });
    } else if (data && typeof data === 'object') {
      const migrated = { ...data };
      if (migrated.setDetails && Array.isArray(migrated.setDetails)) {
        migrated.setDetails = migrated.setDetails.map((sd: any) => ({
          ...sd,
          weight1: sd.weight1 !== undefined ? sd.weight1 : (sd.weight !== undefined ? sd.weight : undefined),
          weight2: sd.weight2 !== undefined ? sd.weight2 : undefined
        }));
      }
      if (migrated.exercises && Array.isArray(migrated.exercises)) {
        migrated.exercises = migrated.exercises.map((ex: any) => migrateWeightData(ex));
      }
      return migrated;
    }
    return data;
  };

  const exportUserData = () => {
    if (!currentUser) {
      alert("Nessun utente attualmente attivo per esportare i dati.");
      return;
    }
    WorkoutService.exportData(currentUser.username, templates, loggedWorkouts);
    alert(`Dati per l'utente ${currentUser.username} esportati con successo! Ricorda, i tuoi dati sono anche salvati automaticamente in questo browser.`);
  };

  const importUserData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const jsonString = event.target?.result as string;
      if (jsonString) {
        const imported = WorkoutService.parseImportedData(jsonString);
        if (imported) {
          if (currentUser && currentUser.username !== imported.username) {
            if (!window.confirm(`Stai per importare i dati per l'utente "${imported.username}". Questo ti scollegherà come "${currentUser.username}" e sovrascriverà eventuali dati locali per "${imported.username}". Continuare?`)) {
              return;
            }
          }
          
          setCurrentUserInternal({ username: imported.username });
          sessionStorage.setItem('gymAppUser', JSON.stringify({ username: imported.username }));

          // Applica migrazione dei dati importati dal vecchio formato weight al nuovo formato weight1/weight2
          const migratedTemplates = migrateWeightData(imported.templates || []);
          const migratedLoggedWorkouts = migrateWeightData(imported.loggedWorkouts || []);
          
          setTemplates(migratedTemplates);
          setLoggedWorkouts(migratedLoggedWorkouts.sort((a: LoggedWorkout, b: LoggedWorkout) => new Date(b.date).getTime() - new Date(a.date).getTime()));
          alert(`Dati per l'utente ${imported.username} importati con successo e salvati in questo browser!`);
          navigate('/', { replace: true });
        } else {
          alert("Errore nell'importazione dei dati: formato file non valido o corrotto.");
        }
      }
    };
    reader.onerror = () => {
        alert("Impossibile leggere il file selezionato.");
    };
    reader.readAsText(file);
  };


  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white"><p>Caricamento...</p></div>;
  }

  return (
    <AppContext.Provider value={{ 
        currentUser, setCurrentUser, 
        templates, addTemplate, updateTemplate, deleteTemplate, duplicateTemplate, reorderTemplates, getTemplateById,
        loggedWorkouts, addLoggedWorkout, updateLoggedWorkout, deleteLoggedWorkout, getLoggedWorkoutById,
        exportUserData, importUserData
      }}>
      <div className="min-h-screen flex flex-col bg-gray-900 text-gray-100">
        {currentUser && <Navbar />}
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/auth" element={<AuthModal />} />
            {currentUser ? (
              <>
                <Route path="/" element={<Dashboard />} />
                <Route path="/ai-generator" element={<AIWorkoutGenerator />} />
                <Route path="/create-template" element={<WorkoutTemplateForm />} />
                <Route path="/edit-template/:templateId" element={<WorkoutTemplateForm />} />
                <Route path="/template/:templateId" element={<ViewTemplateDetail />} />
                <Route path="/view-log/:logId" element={<ViewLoggedWorkout />} />
                <Route path="/log-workout" element={<LogWorkoutForm />} />
                <Route path="/log-workout/:date" element={<LogWorkoutForm />} />
                <Route path="/edit-log/:logId" element={<LogWorkoutForm />} />
                <Route path="/stats" element={<StatsView />} />
                <Route path="/info" element={<InfoSection />} />
              </>
            ) : (
              <Route path="*" element={<AuthModal />} /> 
            )}
          </Routes>
        </main>
      </div>
    </AppContext.Provider>
  );
};

export default App;
