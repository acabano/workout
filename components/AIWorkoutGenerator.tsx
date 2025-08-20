
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GeminiService } from '../services/geminiService';
import { WorkoutTemplate, Exercise, AIWorkoutPlanOptions } from '../types';
import { SparklesIcon } from './IconComponents';

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const LoadingSpinner: React.FC = () => (
    <div className="flex flex-col items-center justify-center text-center">
        <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <h3 className="text-xl font-semibold text-gray-200 mt-4">Il nostro personal trainer AI sta creando il tuo piano...</h3>
        <p className="text-gray-400">Potrebbe volerci qualche secondo.</p>
    </div>
);

const GeneratedPreview: React.FC<{ template: WorkoutTemplate; onEdit: () => void; onRestart: () => void; }> = ({ template, onEdit, onRestart }) => (
    <div className="bg-gray-800 p-6 md:p-8 rounded-lg shadow-xl max-w-3xl mx-auto animate-fade-in">
        <h2 className="text-3xl font-bold text-accent mb-2">Ecco il tuo piano personalizzato!</h2>
        <p className="text-gray-400 mb-6">Questo è un punto di partenza generato dall'AI. Puoi modificarlo per adattarlo perfettamente a te.</p>
        
        <div className="p-4 bg-gray-700 rounded-lg space-y-4">
             <div>
                <h3 className="text-2xl font-semibold text-primary">{template.name}</h3>
                {template.description && <p className="text-sm text-gray-300 mt-1">{template.description}</p>}
             </div>
             <div className="space-y-3 border-t border-gray-600 pt-3">
                {template.exercises.map(ex => (
                    <div key={ex.id} className="p-3 bg-gray-600 rounded-md">
                        <h4 className="font-semibold text-gray-100">{ex.name}</h4>
                        <div className="text-sm text-gray-300 mt-1">
                            {ex.setDetails.length > 0 && <span>{ex.setDetails.length} set / </span>}
                            {ex.setDetails.length > 0 && <span>{ex.setDetails.map(s => s.reps).join('-')} reps / </span>}
                            {ex.pause && <span>{ex.pause}s di pausa</span>}
                        </div>
                        {ex.notes && <p className="text-xs text-gray-400 mt-2"><em><strong>Consiglio AI:</strong> {ex.notes}</em></p>}
                    </div>
                ))}
             </div>
        </div>

        <div className="flex flex-wrap gap-4 justify-end mt-6">
            <button onClick={onRestart} className="py-2 px-6 bg-gray-600 hover:bg-gray-500 text-gray-200 font-semibold rounded-md transition-colors">
                Ricomincia
            </button>
            <button onClick={onEdit} className="py-2 px-6 bg-primary hover:bg-blue-700 text-white font-semibold rounded-md transition-colors flex items-center">
                <SparklesIcon className="w-5 h-5 mr-2"/> Modifica e Salva
            </button>
        </div>
    </div>
);


export const AIWorkoutGenerator: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<AIWorkoutPlanOptions>({
    gender: 'prefer_not_to_say',
    age: 30,
    height: 170,
    weight: 70,
    experience: 'beginner',
    goal: 'general_fitness',
    frequency: 3,
    equipment: 'Palestra completa (bilancieri, manubri, macchine)',
    limitations: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedTemplate, setGeneratedTemplate] = useState<WorkoutTemplate | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setGeneratedTemplate(null);
    try {
      const result = await GeminiService.generateWorkoutPlan(formData);
      if (result && result.name && result.exercises) {
        // Arricchisci il risultato con ID univoci prima di passarlo
        const fullTemplate: WorkoutTemplate = {
            id: generateId(),
            name: result.name,
            description: result.description || '',
            exercises: result.exercises.map(ex => ({
                ...ex,
                id: generateId(),
                setDetails: (ex.setDetails || []).map(sd => ({
                    ...sd,
                    id: generateId()
                }))
            })) as Exercise[]
        };
        setGeneratedTemplate(fullTemplate);
      } else {
        setError("L'AI non è riuscita a generare un piano valido. La risposta era incompleta o malformata. Riprova modificando leggermente i tuoi dati.");
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Si è verificato un errore sconosciuto. Controlla la console per i dettagli.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditAndSave = () => {
    if (generatedTemplate) {
        navigate('/create-template', { state: { aiGeneratedTemplate: generatedTemplate } });
    }
  };

  const handleRestart = () => {
    setGeneratedTemplate(null);
    setError(null);
    setLoading(false);
  };

  if (loading) {
      return <div className="flex items-center justify-center h-96"><LoadingSpinner /></div>;
  }

  if (generatedTemplate) {
      return <GeneratedPreview template={generatedTemplate} onEdit={handleEditAndSave} onRestart={handleRestart} />;
  }

  return (
    <div className="bg-gray-800 p-6 md:p-8 rounded-lg shadow-xl max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <SparklesIcon className="w-12 h-12 mx-auto text-primary" />
        <h2 className="text-3xl font-bold text-primary mt-2">Generatore di Piani AI</h2>
        <p className="text-gray-400 mt-2">Fornisci i tuoi dettagli e lascia che il nostro personal trainer AI crei un piano su misura per te.</p>
      </div>

      {error && <div className="bg-red-900 border border-red-500 text-red-200 p-4 rounded-md mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Physical Details */}
        <fieldset className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <legend className="sr-only">Dettagli Fisici</legend>
            <div>
                <label htmlFor="age" className="block text-sm font-medium text-gray-300 mb-1">Età</label>
                <input type="number" name="age" id="age" value={formData.age} onChange={handleChange} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary" required />
            </div>
            <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-300 mb-1">Sesso</label>
                <select name="gender" id="gender" value={formData.gender} onChange={handleChange} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary">
                    <option value="male">Maschio</option>
                    <option value="female">Femmina</option>
                    <option value="other">Altro</option>
                    <option value="prefer_not_to_say">Preferisco non specificare</option>
                </select>
            </div>
            <div>
                <label htmlFor="height" className="block text-sm font-medium text-gray-300 mb-1">Altezza (cm)</label>
                <input type="number" name="height" id="height" value={formData.height} onChange={handleChange} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary" required />
            </div>
            <div>
                <label htmlFor="weight" className="block text-sm font-medium text-gray-300 mb-1">Peso (kg)</label>
                <input type="number" name="weight" id="weight" value={formData.weight} onChange={handleChange} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary" required />
            </div>
        </fieldset>

        {/* Goals & Experience */}
        <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <legend className="sr-only">Obiettivi ed Esperienza</legend>
             <div>
                <label htmlFor="experience" className="block text-sm font-medium text-gray-300 mb-1">Livello di Esperienza</label>
                <select name="experience" id="experience" value={formData.experience} onChange={handleChange} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary">
                    <option value="beginner">Principiante</option>
                    <option value="intermediate">Intermedio</option>
                    <option value="advanced">Avanzato</option>
                </select>
            </div>
             <div>
                <label htmlFor="goal" className="block text-sm font-medium text-gray-300 mb-1">Obiettivo Principale</label>
                <select name="goal" id="goal" value={formData.goal} onChange={handleChange} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary">
                    <option value="general_fitness">Fitness Generale</option>
                    <option value="muscle_gain">Aumento Massa Muscolare</option>
                    <option value="fat_loss">Perdita di Grasso</option>
                    <option value="strength_gain">Aumento Forza</option>
                    <option value="endurance">Resistenza</option>
                </select>
            </div>
        </fieldset>
        
        {/* Frequency & Equipment */}
         <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <legend className="sr-only">Frequenza e Attrezzatura</legend>
             <div>
                <label htmlFor="frequency" className="block text-sm font-medium text-gray-300 mb-1">Giorni di Allenamento a Settimana</label>
                <input type="number" name="frequency" id="frequency" value={formData.frequency} onChange={handleChange} min="1" max="7" className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary" required />
            </div>
             <div>
                <label htmlFor="equipment" className="block text-sm font-medium text-gray-300 mb-1">Attrezzatura Disponibile</label>
                 <select name="equipment" id="equipment" value={formData.equipment} onChange={handleChange} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary">
                    <option value="Palestra completa (bilancieri, manubri, macchine)">Palestra completa</option>
                    <option value="Solo manubri e panca">Solo manubri e panca</option>
                    <option value="Solo corpo libero">Solo corpo libero</option>
                    <option value="Elastici e corpo libero">Elastici e corpo libero</option>
                </select>
            </div>
        </fieldset>

        {/* Limitations */}
        <div>
            <label htmlFor="limitations" className="block text-sm font-medium text-gray-300 mb-1">Limitazioni Fisiche, Dolori, o Infortuni (Opzionale)</label>
            <textarea
                name="limitations"
                id="limitations"
                value={formData.limitations}
                onChange={handleChange}
                rows={3}
                className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:ring-primary"
                placeholder="Es. 'Mal di schiena cronico, evitare carichi pesanti sulla colonna', 'Dolore alla spalla destra durante le spinte sopra la testa', 'Nessuna limitazione'."
            />
             <p className="text-xs text-gray-400 mt-1">Sii specifico. Questo è l'input più importante per la tua sicurezza.</p>
        </div>

        <div className="pt-4 border-t border-gray-700">
            <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center py-3 px-6 bg-primary hover:bg-blue-700 text-white font-semibold rounded-md transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
                <SparklesIcon className="w-5 h-5 mr-2" />
                {loading ? 'Generazione in corso...' : 'Genera il Mio Piano'}
            </button>
        </div>
      </form>
    </div>
  );
};