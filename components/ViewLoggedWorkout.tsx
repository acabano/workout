
import React, { useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import { Exercise } from '../types';
import { PencilIcon, TrashIcon } from './IconComponents';
import { ExerciseImages } from './ExerciseImages';

const LoggedExerciseDisplay: React.FC<{exercise: Exercise}> = ({ exercise }) => {
  const hasSetDetailsWithContent = exercise.setDetails && exercise.setDetails.length > 0 &&
  exercise.setDetails.some(set => typeof set.reps === 'number' || typeof set.weight === 'number' || typeof set.weight1 === 'number' || typeof set.weight2 === 'number');

  return (
    <div className="p-3 bg-gray-700 rounded-md">
      <p className="font-semibold text-gray-100">{exercise.name}</p>
      {hasSetDetailsWithContent ? (
        <div className="mt-1 space-y-0.5 text-sm">
          {exercise.setDetails.map((set, index) => (
            <div key={set.id || `log-set-${index}`} className="text-gray-300">
              Set {index + 1}:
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
         <p className="text-sm text-gray-300">
          { (typeof exercise.timedSets === 'number' && exercise.timedSets > 1) ? (
            <>
              {exercise.timedSets} Serie da: {exercise.duration}s Lavoro
              {typeof exercise.pause === 'number' && exercise.pause > 0 && `, ${exercise.pause}s Pausa`}
            </>
          ) : (
             <>Durata: {exercise.duration}s
             {typeof exercise.pause === 'number' && exercise.pause > 0 && <span className="text-xs"> (Pausa: {exercise.pause}s)</span>}
             </>
          )}
        </p>
      ) : (
         <p className="text-sm text-gray-400 italic">Nessun dettaglio di serie (con reps/peso) o durata registrato.</p>
      )}
      
      {exercise.notes && <p className="mt-2 text-xs text-gray-400"><em>Note Esercizio: {exercise.notes}</em></p>}
      
      <div className="mt-3">
        <ExerciseImages exercise={exercise} />
      </div>
    </div>
  );
};


export const ViewLoggedWorkout: React.FC = () => {
  const context = useContext(AppContext);
  const { logId } = useParams<{ logId: string }>();
  const navigate = useNavigate();

  if (!context || !logId) {
    return <p className="text-center text-red-500">Errore: Registrazione non trovata o contesto non disponibile.</p>;
  }

  const { getLoggedWorkoutById, deleteLoggedWorkout } = context;
  const log = getLoggedWorkoutById(logId);

  if (!log) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-semibold text-red-500 mb-4">Registrazione Non Trovata</h2>
        <p className="text-gray-400 mb-6">La registrazione di allenamento che stai cercando non esiste o è stata eliminata.</p>
        <Link to="/" className="bg-primary hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors">
          Torna alla Bacheca
        </Link>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm(`Sei sicuro di voler eliminare la registrazione del ${log.date}? Questa azione è irreversibile.`)) {
      deleteLoggedWorkout(log.id);
      navigate('/'); 
    }
  };
  
  const handleEdit = () => {
      navigate(`/edit-log/${log.id}`);
  };


  return (
    <div className="bg-gray-800 p-6 md:p-8 rounded-lg shadow-xl max-w-3xl mx-auto">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-3xl font-bold text-accent mb-2">Dettaglio Allenamento</h2>
          <p className="text-lg text-gray-300">{new Date(log.date + 'T00:00:00Z').toLocaleDateString('it-IT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
        </div>
        <div className="flex space-x-2 flex-shrink-0">
          <button
            onClick={handleEdit}
            className="p-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-md transition-colors"
            title="Modifica Registrazione"
            aria-label={`Modifica la registrazione del ${log.date}`}
          >
            <PencilIcon className="w-5 h-5" />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors"
            title="Elimina Registrazione"
            aria-label={`Elimina la registrazione del ${log.date}`}
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <div className="space-y-2 text-sm bg-gray-900/50 p-4 rounded-md mb-6">
        {log.templateName && <p><strong className="text-gray-400">Modello Usato:</strong> {log.templateName}</p>}
        {typeof log.duration === 'number' && log.duration > 0 && <p><strong className="text-gray-400">Durata Totale:</strong> {log.duration} minuti</p>}
        {log.notes && <p><strong className="text-gray-400">Note Generali:</strong> {log.notes}</p>}
      </div>


      <h3 className="text-xl font-semibold text-gray-200 mb-4 border-t border-gray-700 pt-4">Esercizi Svolti:</h3>
      {log.exercises.length > 0 ? (
        <div className="space-y-4">
          {log.exercises
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((exercise, index) => (
              <div key={exercise.id} className="relative">
                <div className="absolute top-2 left-2 flex items-center justify-center w-6 h-6 bg-accent text-white text-xs font-bold rounded-full">
                  {index + 1}
                </div>
                <div className="pl-10">
                  <LoggedExerciseDisplay exercise={exercise} />
                </div>
              </div>
            ))}
        </div>
      ) : (
        <p className="text-gray-400">Nessun esercizio è stato registrato per questa sessione.</p>
      )}

      <div className="mt-8 text-center">
        <Link to="/" className="text-primary hover:underline">
          &larr; Torna alla Bacheca
        </Link>
      </div>
    </div>
  );
};
