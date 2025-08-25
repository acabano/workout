import React, { useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import { Exercise, SetDetail } from '../types';
import { PencilIcon, TrashIcon, PlusIcon } from './IconComponents';
import { ExerciseImages } from './ExerciseImages';

const ExerciseDisplay: React.FC<{ exercise: Exercise }> = ({ exercise }) => {
  const hasSetDetails = exercise.setDetails && exercise.setDetails.length > 0 &&
  exercise.setDetails.some(set => typeof set.reps === 'number' || typeof set.weight === 'number' || typeof set.weight1 === 'number' || typeof set.weight2 === 'number');

  return (
    <div className="p-4 bg-gray-700 rounded-md shadow">
      <h4 className="text-lg font-semibold text-primary">{exercise.name}</h4>
      
      {hasSetDetails ? (
        <div className="mt-2 space-y-1 text-sm text-gray-300">
          {exercise.setDetails.map((set, index) => (
            <div key={set.id || `set-${index}`} className="ml-2"> {/* Use stable key */}
              <strong>Set {index + 1}:</strong> 
              {typeof set.reps === 'number' ? ` ${set.reps} reps` : ''}
              {typeof set.weight1 === 'number' && typeof set.weight2 === 'number' ? 
                ` @ ${set.weight1}-${set.weight2} kg/lb` : 
                typeof set.weight1 === 'number' ? ` @ ${set.weight1} kg/lb` :
                typeof set.weight2 === 'number' ? ` @ ${set.weight2} kg/lb` :
                typeof set.weight === 'number' ? ` @ ${set.weight} kg/lb` : ''}
              {typeof set.reps !== 'number' && typeof set.weight1 !== 'number' && typeof set.weight2 !== 'number' && typeof set.weight !== 'number' && <span className="text-gray-400"> (Dettagli non specificati per questo set)</span>}
            </div>
          ))}
        </div>
      ) : typeof exercise.duration === 'number' && exercise.duration > 0 ? (
        <p className="text-sm text-gray-300 mt-2">
          { (typeof exercise.timedSets === 'number' && exercise.timedSets > 1) ? (
            <>
              <strong>{exercise.timedSets} Serie da:</strong> {exercise.duration}s Lavoro
              {typeof exercise.pause === 'number' && exercise.pause > 0 && `, ${exercise.pause}s Pausa`}
            </>
          ) : (
            <>
            <strong>Durata:</strong> {exercise.duration} secondi
            {typeof exercise.pause === 'number' && exercise.pause > 0 && <span className="text-xs"> (Pausa: {exercise.pause}s)</span>}
            </>
          )}
        </p>
      ) : (
        <p className="text-sm text-gray-400 mt-2">Nessun dettaglio di serie (con reps/peso) o durata specificato per questo esercizio.</p>
      )}

      {/* General pause is shown if not part of timed sets description already, or if it's a general post-exercise pause */}
      {!(typeof exercise.duration === 'number' && exercise.duration > 0 && typeof exercise.timedSets === 'number' && exercise.timedSets > 1 && typeof exercise.pause === 'number' && exercise.pause > 0) &&
       typeof exercise.pause === 'number' && exercise.pause > 0 && !hasSetDetails &&
        <p className="text-sm text-gray-300 mt-1"><strong>Pausa generale:</strong> {exercise.pause} secondi dopo l'esercizio</p>
      }
      {exercise.notes && <p className="mt-2 text-xs text-gray-400"><em>Note: {exercise.notes}</em></p>}
      
      <div className="mt-3">
        <ExerciseImages exercise={exercise} />
      </div>
    </div>
  );
};

export const ViewTemplateDetail: React.FC = () => {
  const context = useContext(AppContext);
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();

  if (!context || !templateId) {
    return <p className="text-center text-red-500">Errore: Modello non trovato o contesto non disponibile.</p>;
  }

  const { getTemplateById, deleteTemplate } = context;
  const template = getTemplateById(templateId);

  if (!template) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-semibold text-red-500 mb-4">Modello Non Trovato</h2>
        <p className="text-gray-400 mb-6">Il modello di allenamento che stai cercando non esiste o potrebbe essere stato eliminato.</p>
        <Link to="/" className="bg-primary hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors">
          Torna alla Bacheca
        </Link>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm(`Sei sicuro di voler eliminare il modello "${template.name}"? Questa azione è irreversibile.`)) {
      deleteTemplate(template.id);
      navigate('/'); 
    }
  };
  
  const handleLogFromTemplate = () => {
    const today = new Date().toISOString().split('T')[0];
    // Pass deep-copied and correctly formatted template exercises, sorted by order
    const exercisesForLog = template.exercises
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((ex, index) => ({
        ...JSON.parse(JSON.stringify(ex)), // Deep copy
        id: Date.now().toString(36) + Math.random().toString(36).substring(2), // New ID for log
        order: index, // Ensure order is preserved
        setDetails: (ex.setDetails || []).map(sd => ({
          ...JSON.parse(JSON.stringify(sd)), // Deep copy set detail
          id: Date.now().toString(36) + Math.random().toString(36).substring(2), // New ID for set detail in log
          // Migrazione automatica: se esiste weight ma non weight1/weight2, copia weight in weight1
          weight1: sd.weight1 !== undefined ? sd.weight1 : (sd.weight !== undefined ? sd.weight : undefined),
          weight2: sd.weight2 !== undefined ? sd.weight2 : undefined
        })),
        timedSets: typeof ex.timedSets === 'number' ? ex.timedSets : undefined, // Ensure timedSets is passed
      }));

    navigate('/log-workout', { state: { defaultTemplateId: template.id, date: today, prefilledExercises: exercisesForLog } });
  };


  return (
    <div className="bg-gray-800 p-6 md:p-8 rounded-lg shadow-xl max-w-3xl mx-auto">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">{template.name}</h2>
          {template.description && <p className="text-gray-400 mb-4">{template.description}</p>}
        </div>
        <div className="flex space-x-2 flex-shrink-0">
          <button
            onClick={() => navigate(`/edit-template/${template.id}`)}
            className="p-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-md transition-colors"
            title="Modifica Modello"
            aria-label={`Modifica il modello ${template.name}`}
          >
            <PencilIcon className="w-5 h-5" />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors"
            title="Elimina Modello"
            aria-label={`Elimina il modello ${template.name}`}
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="mb-6">
        <button
          onClick={handleLogFromTemplate}
          className="w-full flex items-center justify-center bg-accent hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-md transition-colors"
        >
          <PlusIcon className="w-5 h-5 mr-2" /> Registra Allenamento Usando Questo Modello
        </button>
      </div>

      <h3 className="text-xl font-semibold text-gray-200 mb-4 border-t border-gray-700 pt-4">Esercizi in questo Modello:</h3>
      {template.exercises.length > 0 ? (
        <div className="space-y-4">
          {template.exercises
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((exercise, index) => (
              <div key={exercise.id} className="relative">
                <div className="absolute top-2 left-2 flex items-center justify-center w-6 h-6 bg-primary text-white text-xs font-bold rounded-full">
                  {index + 1}
                </div>
                <div className="pl-10">
                  <ExerciseDisplay exercise={exercise} />
                </div>
              </div>
            ))}
        </div>
      ) : (
        <p className="text-gray-400">Questo modello attualmente non ha esercizi.</p>
      )}

      <div className="mt-8 text-center">
        <Link to="/" className="text-primary hover:underline">
          &larr; Torna alla Bacheca
        </Link>
      </div>
    </div>
  );
};