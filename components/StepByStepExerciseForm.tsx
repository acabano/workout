import React, { useState, useEffect } from 'react';
import { Exercise, SetDetail, LoggedWorkout } from '../types';
import { PlusIcon, TrashIcon, HistoryIcon, LoadIcon, ChevronLeftIcon, ChevronRightIcon } from './IconComponents';
import { ExerciseTimer } from './ExerciseTimer';
import { ExerciseHistoryModal } from './ExerciseHistoryModal';
import { ExerciseImages } from './ExerciseImages';

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

interface StepByStepExerciseFormProps {
  exercises: Exercise[];
  allLoggedWorkouts: LoggedWorkout[];
  onExerciseChange: (index: number, field: keyof Exercise, value: any) => void;
  onSetDetailChange: (exerciseIndex: number, setIndex: number, field: keyof SetDetail, value: string | number | undefined) => void;
  onAddSet: (exerciseIndex: number) => void;
  onRemoveSet: (exerciseIndex: number, setIndex: number) => void;
  onRemove: (index: number) => void;
  onSave: (overallNotes?: string, totalDuration?: number) => void;
  onCancel: () => void;
}

const LoggedExerciseSetRow: React.FC<{
  set: SetDetail;
  setIndex: number;
  exerciseIndex: number;
  onChange: (exerciseIndex: number, setIndex: number, field: keyof SetDetail, value: string | number | undefined) => void;
  onRemove: (exerciseIndex: number, setIndex: number) => void;
}> = ({ set, setIndex, exerciseIndex, onChange, onRemove }) => {
  return (
    <div className="flex items-center space-x-2 p-2 bg-gray-600 rounded">
      <span className="text-sm text-gray-400 w-12 flex-shrink-0">Set {setIndex + 1}</span>
      <input
        type="number"
        value={set.reps || ''}
        onChange={(e) => onChange(exerciseIndex, setIndex, 'reps', e.target.value === '' ? undefined : parseInt(e.target.value))}
        className="w-full p-1.5 bg-gray-500 text-gray-100 border border-gray-400 rounded-md focus:ring-accent focus:border-accent outline-none text-sm"
        placeholder="Reps"
        aria-label={`Reps for set ${setIndex + 1}`}
      />
      <input
        type="number"
        step="0.01"
        value={set.weight1 || ''}
        onChange={(e) => onChange(exerciseIndex, setIndex, 'weight1', e.target.value === '' ? undefined : parseFloat(e.target.value))}
        className="w-full p-1.5 bg-gray-500 text-gray-100 border border-gray-400 rounded-md focus:ring-accent focus:border-accent outline-none text-sm"
        placeholder="Peso 1"
        aria-label={`Weight 1 for set ${setIndex + 1}`}
      />
      <input
        type="number"
        step="0.01"
        value={set.weight2 || ''}
        onChange={(e) => onChange(exerciseIndex, setIndex, 'weight2', e.target.value === '' ? undefined : parseFloat(e.target.value))}
        className="w-full p-1.5 bg-gray-500 text-gray-100 border border-gray-400 rounded-md focus:ring-accent focus:border-accent outline-none text-sm"
        placeholder="Peso 2"
        aria-label={`Weight 2 for set ${setIndex + 1}`}
      />
      <button
        type="button"
        onClick={() => onRemove(exerciseIndex, setIndex)}
        className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"
        title="Rimuovi Set"
      >
        <TrashIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

const SingleExerciseView: React.FC<{
  exercise: Exercise;
  index: number;
  totalExercises: number;
  allLoggedWorkouts: LoggedWorkout[];
  onExerciseChange: (index: number, field: keyof Exercise, value: any) => void;
  onSetDetailChange: (exerciseIndex: number, setIndex: number, field: keyof SetDetail, value: string | number | undefined) => void;
  onAddSet: (exerciseIndex: number) => void;
  onRemoveSet: (exerciseIndex: number, setIndex: number) => void;
  onRemove: (index: number) => void;
}> = ({ exercise, index, totalExercises, allLoggedWorkouts, onExerciseChange, onSetDetailChange, onAddSet, onRemoveSet, onRemove }) => {
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const handleShowHistory = () => {
    if (exercise.name.trim()) {
      setIsHistoryModalOpen(true);
    } else {
      alert("Inserisci un nome per l'esercizio per visualizzare lo storico.");
    }
  };

  const handleLoadLastPerformance = () => {
    if (!exercise.name.trim()) {
      alert("Inserisci un nome per l'esercizio per caricare l'ultima performance.");
      return;
    }

    const historyForExercise = allLoggedWorkouts
      .map(log => {
        const performedEx = log.exercises.find(ex => ex.name.trim().toLowerCase() === exercise.name.trim().toLowerCase());
        return performedEx ? { date: log.date, details: performedEx } : null;
      })
      .filter(entry => entry !== null)
      .sort((a, b) => new Date(b!.date).getTime() - new Date(a!.date).getTime());

    if (historyForExercise.length > 0 && historyForExercise[0]?.details.setDetails) {
      const lastPerformedSets = historyForExercise[0].details.setDetails;
      const newSetDetails = lastPerformedSets.map(s => ({
        ...s,
        id: generateId(),
        weight1: s.weight1 !== undefined ? s.weight1 : (s.weight !== undefined ? s.weight : undefined),
        weight2: s.weight2 !== undefined ? s.weight2 : undefined
      }));
      onExerciseChange(index, 'setDetails', newSetDetails);
    } else {
      alert(`Nessuna performance precedente trovata per ${exercise.name} con dettagli di serie.`);
    }
  };

  return (
    <div className="p-6 bg-gray-700 rounded-lg shadow-lg max-w-2xl mx-auto">
      {/* Header con progresso */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xl font-semibold text-accent">
            Esercizio {index + 1} di {totalExercises}
          </h3>
          <button 
            type="button" 
            onClick={() => onRemove(index)} 
            className="text-red-400 hover:text-red-300 p-2 bg-gray-600 rounded-full"
            title="Rimuovi Esercizio"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
        
        {/* Barra di progresso */}
        <div className="w-full bg-gray-600 rounded-full h-2">
          <div 
            className="bg-accent h-2 rounded-full transition-all duration-300"
            style={{ width: `${((index + 1) / totalExercises) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Nome Esercizio */}
      <div className="mb-6">
        <label htmlFor={`step-ex-name-${index}`} className="block text-lg font-medium text-gray-300 mb-2">
          Nome Esercizio
        </label>
        <div className="flex space-x-2">
          <input 
            type="text" 
            id={`step-ex-name-${index}`} 
            value={exercise.name} 
            onChange={(e) => onExerciseChange(index, 'name', e.target.value)}
            className="flex-1 p-3 bg-gray-600 text-gray-100 border border-gray-500 rounded-l-md focus:ring-accent focus:border-accent outline-none text-lg" 
            placeholder="es., Squat"
            autoFocus
          />
          <button
            type="button"
            onClick={handleShowHistory}
            disabled={!exercise.name.trim()}
            className="p-3 bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-500 flex-shrink-0 rounded-r-md"
            title="Visualizza storico esercizio"
          >
            <HistoryIcon className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Serie Svolte */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-lg font-medium text-gray-300">Serie Svolte (per esercizi con peso):</h4>
          <button
            type="button"
            onClick={handleLoadLastPerformance}
            disabled={!exercise.name.trim()}
            className="text-sm text-purple-400 hover:text-purple-300 flex items-center py-2 px-3 border border-dashed border-gray-500 hover:border-purple-400 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            title="Carica dettagli ultima performance"
          >
            <LoadIcon className="w-4 h-4 mr-1" /> Carica Ultima
          </button>
        </div>
        
        <div className="space-y-3">
          {exercise.setDetails && exercise.setDetails.map((set, setIdx) => (
            <LoggedExerciseSetRow
              key={set.id}
              set={set}
              setIndex={setIdx}
              exerciseIndex={index}
              onChange={onSetDetailChange}
              onRemove={onRemoveSet}
            />
          ))}
          <button 
            type="button" 
            onClick={() => onAddSet(index)}
            className="w-full text-sm text-accent hover:text-green-300 flex items-center justify-center py-3 px-4 border border-dashed border-gray-500 hover:border-accent rounded"
          >
            <PlusIcon className="w-5 h-5 mr-2" /> Aggiungi Set Svolto
          </button>
        </div>
      </div>

      {/* Durata e Pausa */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label htmlFor={`step-ex-duration-${index}`} className="block text-sm font-medium text-gray-300 mb-1">
            Durata Lavoro (sec)
          </label>
          <input 
            type="number" 
            id={`step-ex-duration-${index}`} 
            value={exercise.duration || ''} 
            onChange={(e) => onExerciseChange(index, 'duration', e.target.value === '' ? undefined : parseInt(e.target.value))}
            className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
            placeholder="es., 45"
          />
          <span className="text-xs text-gray-400">(Per es. a tempo)</span>
        </div>
        
        {(typeof exercise.duration === 'number' && exercise.duration > 0) && (
          <div>
            <label htmlFor={`step-ex-timedsets-${index}`} className="block text-sm font-medium text-gray-300 mb-1">
              Numero Serie a Tempo
            </label>
            <input 
              type="number" 
              id={`step-ex-timedsets-${index}`} 
              value={exercise.timedSets || ''} 
              onChange={(e) => onExerciseChange(index, 'timedSets', e.target.value === '' ? undefined : parseInt(e.target.value))}
              className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
              placeholder="es., 3"
              min="1"
            />
          </div>
        )}
        
        <div>
          <label htmlFor={`step-ex-pause-${index}`} className="block text-sm font-medium text-gray-300 mb-1">
            Pausa Effettuata (sec)
          </label>
          <input 
            type="number" 
            id={`step-ex-pause-${index}`} 
            value={exercise.pause || ''} 
            onChange={(e) => onExerciseChange(index, 'pause', e.target.value === '' ? undefined : parseInt(e.target.value))}
            className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
            placeholder="es., 90"
          />
          <span className="text-xs text-gray-400">(Post-esercizio o tra serie)</span>
        </div>
      </div>

      {/* Note */}
      <div className="mb-6">
        <label htmlFor={`step-ex-notes-${index}`} className="block text-sm font-medium text-gray-300 mb-1">
          Note Esercizio
        </label>
        <textarea 
          id={`step-ex-notes-${index}`} 
          value={exercise.notes || ''} 
          onChange={(e) => onExerciseChange(index, 'notes', e.target.value)}
          className="w-full p-3 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
          rows={3}
          placeholder="es., Mi sentivo forte, potrei aumentare il peso la prossima volta."
        ></textarea>
      </div>

      {/* Immagine/Video */}
      <div className="mb-6">
        {exercise.imageUrl ? (
          <div>
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-sm font-medium text-gray-300">Anteprima Esercizio:</h4>
              <button
                type="button"
                onClick={() => onExerciseChange(index, 'imageUrl', '')}
                className="text-xs text-red-400 hover:text-red-300 p-1"
                title="Rimuovi immagine/video"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
            <ExerciseImages exercise={exercise} />
          </div>
        ) : (
          <div>
            <label htmlFor={`step-ex-imageUrl-${index}`} className="block text-sm font-medium text-gray-300 mb-1">
              Link Immagine/Video (Opzionale)
            </label>
            <input 
              type="url" 
              id={`step-ex-imageUrl-${index}`} 
              value={exercise.imageUrl || ''} 
              onChange={(e) => onExerciseChange(index, 'imageUrl', e.target.value)}
              className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
              placeholder="https://esempio.com/immagine-esercizio.jpg"
            />
            <p className="text-xs text-gray-400 mt-1">
              Incolla qui il link di un'immagine o video che mostri come eseguire l'esercizio
            </p>
          </div>
        )}
      </div>

      {/* Timer per esercizi a tempo */}
      {typeof exercise.duration === 'number' && exercise.duration > 0 && (
        <div className="mb-6">
          <ExerciseTimer
            exerciseId={exercise.id}
            duration={exercise.duration}
            pause={typeof exercise.pause === 'number' && exercise.pause > 0 ? exercise.pause : 0}
            totalRounds={typeof exercise.timedSets === 'number' && exercise.timedSets > 0 ? exercise.timedSets : 1}
          />
        </div>
      )}

      {/* Modal per lo storico */}
      {isHistoryModalOpen && (
        <ExerciseHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          exerciseName={exercise.name}
          allLoggedWorkouts={allLoggedWorkouts}
        />
      )}
    </div>
  );
};

export const StepByStepExerciseForm: React.FC<StepByStepExerciseFormProps> = ({
  exercises,
  allLoggedWorkouts,
  onExerciseChange,
  onSetDetailChange,
  onAddSet,
  onRemoveSet,
  onRemove,
  onSave,
  onCancel
}) => {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [overallNotes, setOverallNotes] = useState('');
  const [totalDuration, setTotalDuration] = useState<number | undefined>(undefined);
  const [showFinalStep, setShowFinalStep] = useState(false);

  // Reset current index when exercises change
  useEffect(() => {
    if (currentExerciseIndex >= exercises.length) {
      setCurrentExerciseIndex(Math.max(0, exercises.length - 1));
    }
  }, [exercises.length, currentExerciseIndex]);

  const handleNext = () => {
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    } else {
      setShowFinalStep(true);
    }
  };

  const handlePrevious = () => {
    if (showFinalStep) {
      setShowFinalStep(false);
    } else if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(currentExerciseIndex - 1);
    }
  };

  const handleSave = () => {
    // Validazione prima di salvare
    if (exercises.some(ex => !ex.name.trim())) {
      alert("Tutti gli esercizi devono avere un nome.");
      return;
    }
    if (exercises.length === 0) {
      alert("La registrazione deve contenere almeno un esercizio.");
      return;
    }
    onSave(overallNotes, totalDuration);
  };

  if (exercises.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400 text-lg">Nessun esercizio da visualizzare.</p>
        <button
          onClick={onCancel}
          className="mt-4 px-6 py-2 bg-gray-600 hover:bg-gray-500 text-gray-200 font-semibold rounded-md transition-colors"
        >
          Torna Indietro
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-800 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {showFinalStep ? (
          // Schermata finale per note generali e durata
          <div className="p-6 bg-gray-700 rounded-lg shadow-lg max-w-2xl mx-auto">
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-accent mb-2">
                Finalizza Sessione
              </h3>
              <div className="w-full bg-gray-600 rounded-full h-2">
                <div className="bg-accent h-2 rounded-full transition-all duration-300" style={{ width: '100%' }}></div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label htmlFor="final-totalDuration" className="block text-lg font-medium text-gray-300 mb-2">
                  Durata Totale Allenamento (minuti, opzionale)
                </label>
                <input
                  type="number"
                  id="final-totalDuration"
                  value={totalDuration || ''}
                  onChange={(e) => setTotalDuration(e.target.value === '' ? undefined : parseInt(e.target.value))}
                  className="w-full p-3 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none text-lg"
                  placeholder="es., 60"
                />
              </div>
              
              <div>
                <label htmlFor="final-overallNotes" className="block text-lg font-medium text-gray-300 mb-2">
                  Note Generali Allenamento (Opzionale)
                </label>
                <textarea
                  id="final-overallNotes"
                  value={overallNotes}
                  onChange={(e) => setOverallNotes(e.target.value)}
                  className="w-full p-3 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none"
                  rows={4}
                  placeholder="es., Ottima sessione! Mi sentivo forte oggi, potrei aumentare i pesi la prossima volta."
                ></textarea>
              </div>
            </div>

            {/* Navigazione finale */}
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-700">
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-gray-200 font-semibold rounded-md transition-colors"
                >
                  Annulla
                </button>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="flex items-center px-4 py-3 bg-gray-600 hover:bg-gray-500 text-gray-200 font-semibold rounded-md transition-colors"
                >
                  <ChevronLeftIcon className="w-5 h-5 mr-1" />
                  Indietro
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  className="flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors"
                >
                  Salva Sessione
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Schermata normale degli esercizi
          <>
            {/* Header con navigazione */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-accent">
                  Registrazione Step-by-Step
                </h2>
                <div className="text-gray-400">
                  {currentExerciseIndex + 1} di {exercises.length} esercizi
                </div>
              </div>
            </div>

            {/* Esercizio corrente */}
            <SingleExerciseView
              exercise={exercises[currentExerciseIndex]}
              index={currentExerciseIndex}
              totalExercises={exercises.length}
              allLoggedWorkouts={allLoggedWorkouts}
              onExerciseChange={onExerciseChange}
              onSetDetailChange={onSetDetailChange}
              onAddSet={onAddSet}
              onRemoveSet={onRemoveSet}
              onRemove={onRemove}
            />

            {/* Navigazione */}
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-700">
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-gray-200 font-semibold rounded-md transition-colors"
                >
                  Annulla
                </button>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentExerciseIndex === 0}
                  className="flex items-center px-4 py-3 bg-gray-600 hover:bg-gray-500 text-gray-200 font-semibold rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeftIcon className="w-5 h-5 mr-1" />
                  Precedente
                </button>

                {currentExerciseIndex < exercises.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center px-4 py-3 bg-accent hover:bg-green-700 text-white font-semibold rounded-md transition-colors"
                  >
                    Successivo
                    <ChevronRightIcon className="w-5 h-5 ml-1" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors"
                  >
                    Finalizza
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
