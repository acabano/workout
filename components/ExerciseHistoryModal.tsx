import React from 'react';
import { LoggedWorkout, Exercise } from '../types';

interface ExerciseHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  exerciseName: string;
  allLoggedWorkouts: LoggedWorkout[];
}

interface HistoricalPerformance {
  date: string;
  exerciseDetails: Exercise;
}

export const ExerciseHistoryModal: React.FC<ExerciseHistoryModalProps> = ({
  isOpen,
  onClose,
  exerciseName,
  allLoggedWorkouts,
}) => {
  if (!isOpen) return null;

  const relevantHistory: HistoricalPerformance[] = allLoggedWorkouts
    .map(log => {
      const performedExercise = log.exercises.find(ex => ex.name.trim().toLowerCase() === exerciseName.trim().toLowerCase());
      return performedExercise ? { date: log.date, exerciseDetails: performedExercise } : null;
    })
    .filter((entry): entry is HistoricalPerformance => entry !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div 
        className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 z-50" 
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exercise-history-title"
    >
      <div 
        className="bg-gray-800 p-6 rounded-lg shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col"
        onClick={e => e.stopPropagation()} // Prevent closing when clicking inside modal
      >
        <h3 id="exercise-history-title" className="text-2xl font-semibold text-primary mb-4">
          Storico per: <span className="text-accent">{exerciseName}</span>
        </h3>
        
        {relevantHistory.length === 0 ? (
          <p className="text-gray-400">Nessuno storico trovato per questo esercizio.</p>
        ) : (
          <div className="overflow-y-auto space-y-4 pr-2">
            {relevantHistory.map((entry) => (
              <div key={`${entry.date}-${entry.exerciseDetails.id}`} className="p-3 bg-gray-700 rounded-md">
                <p className="font-semibold text-gray-200 mb-1">
                  {new Date(entry.date + 'T00:00:00Z').toLocaleDateString('it-IT', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                </p>
                <div className="text-sm text-gray-300 space-y-1">
                  {entry.exerciseDetails.setDetails && entry.exerciseDetails.setDetails.length > 0 && entry.exerciseDetails.setDetails.some(s => typeof s.reps === 'number' || typeof s.weight === 'number' || typeof s.weight1 === 'number' || typeof s.weight2 === 'number') ? (
                    entry.exerciseDetails.setDetails.map((set, idx) => (
                      <div key={set.id || `hist-set-${idx}`}>
                        Set {idx + 1}:
                        {typeof set.reps === 'number' ? ` ${set.reps} reps` : ''}
                        {typeof set.weight1 === 'number' && typeof set.weight2 === 'number' ? 
                          ` @ ${set.weight1}-${set.weight2} kg/lb` : 
                          typeof set.weight1 === 'number' ? ` @ ${set.weight1} kg/lb` :
                          typeof set.weight2 === 'number' ? ` @ ${set.weight2} kg/lb` :
                          typeof set.weight === 'number' ? ` @ ${set.weight} kg/lb` : ''}
                        {(typeof set.reps !== 'number' && typeof set.weight1 !== 'number' && typeof set.weight2 !== 'number' && typeof set.weight !== 'number') && <span className="text-gray-500 italic"> (nessun dettaglio rep/peso)</span>}
                      </div>
                    ))
                  ) : typeof entry.exerciseDetails.duration === 'number' && entry.exerciseDetails.duration > 0 ? (
                    <p>
                        { (typeof entry.exerciseDetails.timedSets === 'number' && entry.exerciseDetails.timedSets > 1) ? (
                            <>
                            {entry.exerciseDetails.timedSets} Serie da: {entry.exerciseDetails.duration}s Lavoro
                            {typeof entry.exerciseDetails.pause === 'number' && entry.exerciseDetails.pause > 0 && `, ${entry.exerciseDetails.pause}s Pausa`}
                            </>
                        ) : (
                            <>Durata: {entry.exerciseDetails.duration}s</>
                        )}
                    </p>
                  ) : (
                    <p className="text-gray-400 italic">Nessun dettaglio di serie o durata registrato.</p>
                  )}
                  {entry.exerciseDetails.notes && <p className="mt-1 text-xs text-gray-400"><em>Note Esercizio: {entry.exerciseDetails.notes}</em></p>}
                </div>
              </div>
            ))}
          </div>
        )}
        
        <button
          onClick={onClose}
          className="mt-6 bg-primary hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors self-end"
          aria-label="Chiudi storico esercizio"
        >
          Chiudi
        </button>
      </div>
    </div>
  );
};
