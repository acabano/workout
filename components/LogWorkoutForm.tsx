import React, { useState, useContext, useEffect, useCallback, memo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { AppContext } from '../App';
import { LoggedWorkout, Exercise, SetDetail } from '../types';
import { PlusIcon, TrashIcon, HistoryIcon, LoadIcon } from './IconComponents';
import { ExerciseTimer } from './ExerciseTimer';
import { ExerciseHistoryModal } from './ExerciseHistoryModal';
import { ExerciseImages } from './ExerciseImages';
import { StepByStepExerciseForm } from './StepByStepExerciseForm';

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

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

const LoggedExerciseItem: React.FC<{ 
  exercise: Exercise; 
  index: number; 
  allLoggedWorkouts: LoggedWorkout[];
  onChange: (index: number, field: keyof Exercise, value: any) => void; 
  onSetDetailChange: (exerciseIndex: number, setIndex: number, field: keyof SetDetail, value: string | number | undefined) => void;
  onAddSet: (exerciseIndex: number) => void;
  onRemoveSet: (exerciseIndex: number, setIndex: number) => void;
  onRemove: (index: number) => void;
}> = memo(({ exercise, index, allLoggedWorkouts, onChange, onSetDetailChange, onAddSet, onRemoveSet, onRemove }) => {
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
      // Create new setDetails with new IDs for the current log
      const newSetDetails = lastPerformedSets.map(s => ({
        ...s,
        id: generateId(),
        // Migrazione automatica: se esiste weight ma non weight1/weight2, copia weight in weight1
        weight1: s.weight1 !== undefined ? s.weight1 : (s.weight !== undefined ? s.weight : undefined),
        weight2: s.weight2 !== undefined ? s.weight2 : undefined
      }));
      onChange(index, 'setDetails', newSetDetails);
      // alert(`Caricati i dettagli dell'ultima performance per ${exercise.name}.`);
    } else {
      alert(`Nessuna performance precedente trovata per ${exercise.name} con dettagli di serie.`);
    }
  };


  return (
    <div className="p-4 bg-gray-700 rounded-md space-y-3 relative">
      <button 
        type="button" 
        onClick={() => onRemove(index)} 
        className="absolute top-2 right-2 text-red-400 hover:text-red-300 p-1 bg-gray-600 rounded-full"
        title="Rimuovi Esercizio"
      >
        <TrashIcon className="w-4 h-4" />
      </button>
      
      <div>
        <label htmlFor={`log-ex-name-${index}`} className="block text-sm font-medium text-gray-300 mb-1">Nome Esercizio</label>
        <div className="flex space-x-1">
          <input 
            type="text" 
            id={`log-ex-name-${index}`} 
            value={exercise.name} 
            onChange={(e) => onChange(index, 'name', e.target.value)}
            className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-l-md focus:ring-accent focus:border-accent outline-none" 
            placeholder="es., Squat"
          />
          <button
            type="button"
            onClick={handleShowHistory}
            disabled={!exercise.name.trim()}
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-500 flex-shrink-0 rounded-r-md"
            title="Visualizza storico esercizio"
          >
            <HistoryIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      


      <div className="space-y-2">
        <div className="flex justify-between items-center">
            <h4 className="text-sm font-medium text-gray-300">Serie Svolte (per esercizi con peso):</h4>
            <button
                type="button"
                onClick={handleLoadLastPerformance}
                disabled={!exercise.name.trim()}
                className="text-xs text-purple-400 hover:text-purple-300 flex items-center py-1 px-2 border border-dashed border-gray-500 hover:border-purple-400 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                title="Carica dettagli ultima performance"
            >
                <LoadIcon className="w-3 h-3 mr-1" /> Carica Ultima
            </button>
        </div>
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
          className="text-sm text-accent hover:text-green-300 flex items-center py-1 px-2 border border-dashed border-gray-500 hover:border-accent rounded"
        >
          <PlusIcon className="w-4 h-4 mr-1" /> Aggiungi Set Svolto
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label htmlFor={`log-ex-duration-${index}`} className="block text-sm font-medium text-gray-300 mb-1">Durata Lavoro (sec)</label>
          <input 
            type="number" 
            id={`log-ex-duration-${index}`} 
            value={exercise.duration || ''} 
            onChange={(e) => onChange(index, 'duration', e.target.value === '' ? undefined : parseInt(e.target.value))}
            className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
            placeholder="es., 45 (per cardio)"
          />
          <span className="text-xs text-gray-400">(Per es. a tempo)</span>
        </div>
        {(typeof exercise.duration === 'number' && exercise.duration > 0) && (
           <div>
            <label htmlFor={`log-ex-timedsets-${index}`} className="block text-sm font-medium text-gray-300 mb-1">Numero Serie a Tempo</label>
            <input 
              type="number" 
              id={`log-ex-timedsets-${index}`} 
              value={exercise.timedSets || ''} 
              onChange={(e) => onChange(index, 'timedSets', e.target.value === '' ? undefined : parseInt(e.target.value))}
              className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
              placeholder="es., 3"
              min="1"
            />
          </div>
        )}
        <div>
          <label htmlFor={`log-ex-pause-${index}`} className="block text-sm font-medium text-gray-300 mb-1">Pausa Effettuata (sec)</label>
          <input 
            type="number" 
            id={`log-ex-pause-${index}`} 
            value={exercise.pause || ''} 
            onChange={(e) => onChange(index, 'pause', e.target.value === '' ? undefined : parseInt(e.target.value))}
            className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
            placeholder="es., 90"
          />
           <span className="text-xs text-gray-400">(Post-esercizio o tra serie a tempo)</span>
        </div>
      </div>
      <div>
        <label htmlFor={`log-ex-notes-${index}`} className="block text-sm font-medium text-gray-300 mb-1">Note Esercizio</label>
        <textarea 
          id={`log-ex-notes-${index}`} 
          value={exercise.notes || ''} 
          onChange={(e) => onChange(index, 'notes', e.target.value)}
          className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
          rows={2}
          placeholder="es., Mi sentivo forte, potrei aumentare il peso la prossima volta."
        ></textarea>
      </div>
      
      {/* Gestione immagine/video dell'esercizio */}
      <div className="mt-3">
        {exercise.imageUrl ? (
          <div>
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-sm font-medium text-gray-300">Anteprima Esercizio:</h4>
              <button
                type="button"
                onClick={() => onChange(index, 'imageUrl', '')}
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
            <label htmlFor={`log-ex-imageUrl-${index}`} className="block text-sm font-medium text-gray-300 mb-1">Link Immagine/Video (Opzionale)</label>
            <input 
              type="url" 
              id={`log-ex-imageUrl-${index}`} 
              value={exercise.imageUrl || ''} 
              onChange={(e) => onChange(index, 'imageUrl', e.target.value)}
              className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-accent focus:border-accent outline-none" 
              placeholder="https://esempio.com/immagine-esercizio.jpg"
            />
            <p className="text-xs text-gray-400 mt-1">Incolla qui il link di un'immagine o video che mostri come eseguire l'esercizio (YouTube, MP4, JPG, PNG, ecc.)</p>
          </div>
        )}
      </div>
      {typeof exercise.duration === 'number' && exercise.duration > 0 && (
        <ExerciseTimer
          exerciseId={exercise.id}
          duration={exercise.duration}
          pause={typeof exercise.pause === 'number' && exercise.pause > 0 ? exercise.pause : 0}
          totalRounds={typeof exercise.timedSets === 'number' && exercise.timedSets > 0 ? exercise.timedSets : 1}
        />
      )}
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
});


export const LogWorkoutForm: React.FC = () => {
  const context = useContext(AppContext);
  const navigate = useNavigate();
  const { date: dateParam, logId } = useParams<{ date?: string, logId?: string }>();
  const location = useLocation();

  const [workoutDate, setWorkoutDate] = useState(dateParam || new Date().toISOString().split('T')[0]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [overallNotes, setOverallNotes] = useState('');
  const [totalDuration, setTotalDuration] = useState<number | undefined>(undefined);
  const [isEditing, setIsEditing] = useState(false);
  const [isStepByStepMode, setIsStepByStepMode] = useState(false);

  const convertToNewFormatIfNeeded = useCallback((exercise: Exercise): Exercise => {
    let newSetDetails: SetDetail[] = (exercise.setDetails || []).map(sd => ({
      ...sd, 
      id: sd.id || generateId(),
      // Migrazione automatica: se esiste weight ma non weight1/weight2, copia weight in weight1
      weight1: sd.weight1 !== undefined ? sd.weight1 : (sd.weight !== undefined ? sd.weight : undefined),
      weight2: sd.weight2 !== undefined ? sd.weight2 : undefined
    }));

    if (newSetDetails.length === 0 && typeof exercise.sets === 'number' && exercise.sets > 0 && (exercise.reps || exercise.weight || typeof exercise.reps === 'number' || typeof exercise.weight === 'number')) {
      for (let i = 0; i < exercise.sets; i++) {
        newSetDetails.push({
          id: generateId(),
          reps: exercise.reps,
          weight: exercise.weight, // mantenuto per compatibilità
          weight1: exercise.weight, // migrazione automatica
          weight2: undefined
        });
      }
    }
    return { 
      ...exercise, 
      id: exercise.id || generateId(), 
      setDetails: newSetDetails,
      timedSets: typeof exercise.timedSets === 'number' ? exercise.timedSets : undefined,
              sets: undefined, reps: undefined, weight: undefined
    };
  }, []);


  const initializeForm = useCallback(() => {
    const passedState = location.state as { defaultTemplateId?: string, date?: string, prefilledExercises?: Exercise[] }; 
    
    let initialDate = dateParam || new Date().toISOString().split('T')[0];
    if (passedState?.date) {
        initialDate = passedState.date;
    }
    setWorkoutDate(initialDate);

    if (logId && context?.getLoggedWorkoutById) {
      const existingLog = context.getLoggedWorkoutById(logId);
      if (existingLog) {
        setWorkoutDate(existingLog.date);
        setSelectedTemplateId(existingLog.templateId || '');
        setExercises(existingLog.exercises.map(ex => convertToNewFormatIfNeeded(JSON.parse(JSON.stringify(ex))))); 
        setOverallNotes(existingLog.notes || '');
        setTotalDuration(existingLog.duration);
        setIsEditing(true);
      } else {
        navigate('/', {replace: true}); 
      }
    } else if (passedState?.defaultTemplateId && context?.templates) {
        const template = context.templates.find(t => t.id === passedState.defaultTemplateId);
        if (template) {
            setSelectedTemplateId(template.id);
             if (passedState.prefilledExercises) {
                setExercises(passedState.prefilledExercises.map(ex => convertToNewFormatIfNeeded(JSON.parse(JSON.stringify(ex)))));
            } else { 
                setExercises(template.exercises.map(ex => 
                  convertToNewFormatIfNeeded({ 
                    ...JSON.parse(JSON.stringify(ex)), 
                    id: generateId(), 
                    setDetails: (ex.setDetails || []).map(sd => ({ ...JSON.parse(JSON.stringify(sd)), id: generateId() })) ,
                    timedSets: typeof ex.timedSets === 'number' ? ex.timedSets : undefined
                  })
                ));
            }
        } else { 
             setExercises([{ id: generateId(), name: '', setDetails: [{ id: generateId(), reps: undefined, weight1: undefined, weight2: undefined }], timedSets: undefined }]);
        }
        setIsEditing(false);
        setOverallNotes('');
        setTotalDuration(undefined);
    }
    else {
      setExercises([{ id: generateId(), name: '', setDetails: [{ id: generateId(), reps: undefined, weight1: undefined, weight2: undefined }], timedSets: undefined }]);
      setIsEditing(false);
      setSelectedTemplateId('');
      setOverallNotes('');
      setTotalDuration(undefined);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logId, context?.getLoggedWorkoutById, context?.templates, navigate, location.state, convertToNewFormatIfNeeded, dateParam]);


  useEffect(() => {
    initializeForm();
  }, [initializeForm]);

  if (!context) return <p>Caricamento contesto...</p>;
  const { templates, addLoggedWorkout, updateLoggedWorkout, loggedWorkouts, deleteLoggedWorkout } = context;

  const handleTemplateChange = (newTemplateId: string) => {
    setSelectedTemplateId(newTemplateId);
    if (!newTemplateId) { 
        setExercises([{ id: generateId(), name: '', setDetails: [{id: generateId(), reps: undefined, weight1: undefined, weight2: undefined}], timedSets: undefined }]);
        return;
    }
    const template = templates.find(t => t.id === newTemplateId);
    if (template) {
      // Sort exercises by order field, then map them
      const sortedExercises = template.exercises
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map(ex => 
          convertToNewFormatIfNeeded({ 
            ...JSON.parse(JSON.stringify(ex)), 
            id: generateId(), 
            setDetails: (ex.setDetails || []).map(sd => ({ 
              ...JSON.parse(JSON.stringify(sd)),
              id: generateId(),
              // Migrazione automatica: se esiste weight ma non weight1/weight2, copia weight in weight1
              weight1: sd.weight1 !== undefined ? sd.weight1 : (sd.weight !== undefined ? sd.weight : undefined),
              weight2: sd.weight2 !== undefined ? sd.weight2 : undefined
            })),
            timedSets: typeof ex.timedSets === 'number' ? ex.timedSets : undefined
          })
        );
      setExercises(sortedExercises);
    } else {
      setExercises([{ id: generateId(), name: '', setDetails: [{id: generateId(), reps: undefined, weight1: undefined, weight2: undefined}], timedSets: undefined }]);
    }
  };

  const handleExerciseChange = (index: number, field: keyof Exercise, value: any) => {
    const newExercises = [...exercises];
    if (field === 'setDetails') { // If the entire setDetails array is being replaced
        newExercises[index].setDetails = value.map((sd: SetDetail) => ({
          ...sd, 
          id: sd.id || generateId(),
          // Migrazione automatica: se esiste weight ma non weight1/weight2, copia weight in weight1
          weight1: sd.weight1 !== undefined ? sd.weight1 : (sd.weight !== undefined ? sd.weight : undefined),
          weight2: sd.weight2 !== undefined ? sd.weight2 : undefined
        }));
    } else {
        (newExercises[index] as any)[field] = value;
    }

    if (field === 'duration' && (!value || value <= 0)) {
        newExercises[index].timedSets = undefined;
    }
    if (field === 'timedSets' && value && value > 0 && (!newExercises[index].duration || newExercises[index].duration! <= 0)) {
         newExercises[index].timedSets = undefined; 
         alert("Per impostare 'Numero Serie a Tempo', è necessario specificare una 'Durata Lavoro (sec)' valida e maggiore di zero.");
    }
    setExercises(newExercises);
  };

  const handleSetDetailChange = (exerciseIndex: number, setIndex: number, field: keyof SetDetail, value: string | number | undefined) => {
    const newExercises = [...exercises];
    const exercise = newExercises[exerciseIndex];
    if (exercise) {
        const newSetDetails = [...(exercise.setDetails || [])];
        if (newSetDetails[setIndex]) {
          (newSetDetails[setIndex] as any)[field] = value;
          // Migrazione automatica: se viene modificato weight, aggiorna anche weight1 se non è già impostato
          if (field === 'weight' && value !== undefined && newSetDetails[setIndex].weight1 === undefined) {
            (newSetDetails[setIndex] as any).weight1 = value;
          }
          exercise.setDetails = newSetDetails;
          setExercises(newExercises);
        }
    }
  };

  const addSetToExercise = (exerciseIndex: number) => {
    const newExercises = [...exercises];
    const exercise = newExercises[exerciseIndex];
    if (exercise) {
        const newSetDetails = [...(exercise.setDetails || [])];
        newSetDetails.push({ id: generateId(), reps: undefined, weight1: undefined, weight2: undefined });
        exercise.setDetails = newSetDetails;
        setExercises(newExercises);
    }
  };

  const removeSetFromExercise = (exerciseIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    const exercise = newExercises[exerciseIndex];
    if (exercise) {
        const newSetDetails = (exercise.setDetails || []).filter((_, sIdx) => sIdx !== setIndex);
        exercise.setDetails = newSetDetails;
        setExercises(newExercises);
    }
  };

  const addExercise = () => {
    const newExercise: Exercise = {
      id: generateId(),
      name: '',
      setDetails: [{id: generateId(), reps: undefined, weight1: undefined, weight2: undefined}],
      timedSets: undefined,
      order: exercises.length // Assign the next order number
    };
    setExercises([...exercises, newExercise]);
  };

  const removeExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };
  
  const handleSubmit = (e: React.FormEvent, stepByStepNotes?: string, stepByStepDuration?: number) => {
    e.preventDefault();
    if (!workoutDate) {
      alert("La data dell'allenamento è obbligatoria.");
      return;
    }
    if (exercises.some(ex => !ex.name.trim())) {
      alert("Tutti gli esercizi devono avere un nome.");
      return;
    }
    if (exercises.length === 0) {
      alert("La registrazione deve contenere almeno un esercizio.");
      return;
    }

    // Usa i parametri step-by-step se forniti, altrimenti usa i valori dello stato
    const finalNotes = stepByStepNotes !== undefined ? stepByStepNotes : overallNotes;
    const finalDuration = stepByStepDuration !== undefined ? stepByStepDuration : totalDuration;

    const selectedTemplateDetails = templates.find(t => t.id === selectedTemplateId);

    const processedExercises = exercises.map(ex => {
      const duration = ex.duration === undefined || isNaN(ex.duration) || ex.duration <=0 ? undefined : Number(ex.duration);
      let timedSets = ex.timedSets === undefined || isNaN(ex.timedSets) || ex.timedSets <=0 ? undefined : Number(ex.timedSets);
      
      if (!duration) { 
        timedSets = undefined;
      }
      
      return {
      ...ex,
      id: ex.id || generateId(),
      setDetails: (ex.setDetails || []).map(sd => ({
          ...sd, 
          id: sd.id || generateId(),
          reps: sd.reps === undefined || isNaN(sd.reps) ? undefined : Number(sd.reps),
          weight: sd.weight === undefined || isNaN(sd.weight) ? undefined : Number(sd.weight),
          weight1: sd.weight1 === undefined || isNaN(sd.weight1) ? undefined : Number(sd.weight1),
          weight2: sd.weight2 === undefined || isNaN(sd.weight2) ? undefined : Number(sd.weight2),
      })).filter(sd => sd.reps !== undefined || sd.weight !== undefined || sd.weight1 !== undefined || sd.weight2 !== undefined),
      duration: duration,
      timedSets: timedSets,
      pause: ex.pause === undefined || isNaN(ex.pause) ? undefined : Number(ex.pause),
      sets: undefined,
      reps: undefined,
      weight: undefined,
    }});

    const loggedWorkout: LoggedWorkout = {
      id: isEditing && logId ? logId : generateId(),
      date: workoutDate,
      templateId: selectedTemplateId || undefined,
      templateName: selectedTemplateDetails?.name || undefined,
      exercises: processedExercises,
      notes: finalNotes.trim() || undefined,
      duration: finalDuration === undefined || isNaN(finalDuration) ? undefined : Number(finalDuration),
    };

    if (isEditing) {
      updateLoggedWorkout(loggedWorkout);
    } else {
      addLoggedWorkout(loggedWorkout);
    }
    navigate('/');
  };
  
  const handleDelete = () => {
    if (!logId) return;
    if (window.confirm("Sei sicuro di voler eliminare questa registrazione di allenamento? Questa azione è irreversibile.")) {
      deleteLoggedWorkout(logId);
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="bg-gray-800 p-6 md:p-8 rounded-lg shadow-xl max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold text-accent mb-6">{isEditing ? 'Modifica' : 'Registra'} Sessione di Allenamento</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="workoutDate" className="block text-sm font-medium text-gray-300 mb-1">Data</label>
            <input
              type="date"
              id="workoutDate"
              value={workoutDate}
              onChange={(e) => setWorkoutDate(e.target.value)}
              className="w-full p-3 bg-gray-700 text-gray-100 border border-gray-600 rounded-md focus:ring-2 focus:ring-accent focus:border-transparent outline-none"
              required
              aria-required="true"
            />
          </div>
          <div>
            <label htmlFor="templateSelect" className="block text-sm font-medium text-gray-300 mb-1">Usa Modello (Opzionale)</label>
            <select
              id="templateSelect"
              value={selectedTemplateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="w-full p-3 bg-gray-700 text-gray-100 border border-gray-600 rounded-md focus:ring-2 focus:ring-accent focus:border-transparent outline-none appearance-none"
              style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
              aria-label="Seleziona un modello di allenamento da usare"
            >
              <option value="">-- Seleziona un Modello --</option>
              {templates
                .filter(t => !t.isDisabled)
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map(template => (
                <option key={template.id} value={template.id}>{template.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex justify-between items-center pt-4 border-t border-gray-700">
          <h3 className="text-xl font-semibold text-gray-200">Esercizi Svolti</h3>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-400">Modalità:</span>
            <button
              type="button"
              onClick={() => setIsStepByStepMode(!isStepByStepMode)}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                isStepByStepMode 
                  ? 'bg-accent text-white' 
                  : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
              }`}
            >
              {isStepByStepMode ? 'Step-by-Step' : 'Vista Normale'}
            </button>
          </div>
        </div>

        {isStepByStepMode ? (
          <StepByStepExerciseForm
            exercises={exercises}
            allLoggedWorkouts={loggedWorkouts}
            onExerciseChange={handleExerciseChange}
            onSetDetailChange={handleSetDetailChange}
            onAddSet={addSetToExercise}
            onRemoveSet={removeSetFromExercise}
            onRemove={removeExercise}
            onSave={(notes, duration) => handleSubmit({ preventDefault: () => {} } as React.FormEvent, notes, duration)}
            onCancel={() => navigate('/')}
          />
        ) : (
          <div className="space-y-4">
            {exercises.map((ex, index) => (
              <LoggedExerciseItem 
                key={ex.id || `logged-ex-${index}`} 
                exercise={ex} 
                index={index} 
                allLoggedWorkouts={loggedWorkouts}
                onChange={handleExerciseChange} 
                onSetDetailChange={handleSetDetailChange}
                onAddSet={addSetToExercise}
                onRemoveSet={removeSetFromExercise}
                onRemove={removeExercise}
              />
            ))}
          </div>
        )}
        {!isStepByStepMode && (
          <button
            type="button"
            onClick={addExercise}
            className="flex items-center justify-center w-full mt-2 py-2 px-4 border border-dashed border-gray-600 rounded-md text-gray-400 hover:text-gray-200 hover:border-gray-500 transition-colors"
            aria-label="Aggiungi un nuovo esercizio alla registrazione"
          >
            <PlusIcon className="w-5 h-5 mr-2" /> Aggiungi Esercizio alla Registrazione
          </button>
        )}

        {!isStepByStepMode && (
          <>
            <div>
              <label htmlFor="totalDuration" className="block text-sm font-medium text-gray-300 mb-1">Durata Totale Allenamento (minuti, opzionale)</label>
              <input
                type="number"
                id="totalDuration"
                value={totalDuration || ''}
                onChange={(e) => setTotalDuration(e.target.value === '' ? undefined : parseInt(e.target.value))}
                className="w-full p-3 bg-gray-700 text-gray-100 border border-gray-600 rounded-md focus:ring-2 focus:ring-accent focus:border-transparent outline-none"
                placeholder="es., 60"
              />
            </div>
            
            <div>
              <label htmlFor="overallNotes" className="block text-sm font-medium text-gray-300 mb-1">Note Generali Allenamento (Opzionale)</label>
              <textarea
                id="overallNotes"
                value={overallNotes}
                onChange={(e) => setOverallNotes(e.target.value)}
                className="w-full p-3 bg-gray-700 text-gray-100 border border-gray-600 rounded-md focus:ring-2 focus:ring-accent focus:border-transparent outline-none"
                rows={3}
                placeholder="es., Ottima sessione! Un po' stanco sull'ultima serie."
              />
            </div>
          </>
        )}

        {!isStepByStepMode && (
          <div className="flex justify-between items-center pt-6 border-t border-gray-700">
            <div>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex items-center py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md transition-colors"
                  title="Elimina questa registrazione"
                >
                  <TrashIcon className="w-5 h-5 mr-2" />
                  Elimina
                </button>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="py-2 px-4 bg-gray-600 hover:bg-gray-500 text-gray-200 font-semibold rounded-md transition-colors"
              >
                Annulla
              </button>
              <button
                type="submit"
                className="py-2 px-6 bg-accent hover:bg-green-700 text-white font-semibold rounded-md transition-colors"
              >
                {isEditing ? 'Salva Modifiche' : 'Registra Allenamento'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};