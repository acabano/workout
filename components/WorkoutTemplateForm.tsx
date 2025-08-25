import React, { useState, useContext, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AppContext } from '../App';
import { WorkoutTemplate, Exercise, SetDetail } from '../types';
import { PlusIcon, TrashIcon, DragHandleIcon } from './IconComponents';
import { ExerciseImages } from './ExerciseImages';
import { ExerciseSetRow } from './ExerciseSetRow';

// Helper to generate unique IDs (simple version)
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const SortableExerciseItem: React.FC<{ 
  exercise: Exercise; 
  index: number; 
  onChange: (index: number, field: keyof Exercise, value: any) => void;
  onSetDetailChange: (exerciseIndex: number, setIndex: number, field: keyof SetDetail, value: string | number) => void;
  onAddSet: (exerciseIndex: number) => void;
  onRemoveSet: (exerciseIndex: number, setIndex: number) => void;
  onRemove: (index: number) => void;
}> = ({ exercise, index, onChange, onSetDetailChange, onAddSet, onRemoveSet, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: exercise.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className={`relative space-y-3 rounded-md bg-gray-700 p-4 ${isDragging ? 'shadow-lg' : ''}`}
    >
      {/* Drag Handle */}
      <div className="absolute top-2 left-2 flex items-center justify-center w-8 h-8 bg-gray-600 rounded-full cursor-grab active:cursor-grabbing hover:bg-gray-500 transition-colors" {...attributes} {...listeners}>
        <DragHandleIcon className="h-4 w-4 text-gray-300" />
      </div>

      {/* Exercise Number Badge */}
      <div className="absolute top-2 left-12 flex items-center justify-center w-6 h-6 bg-primary text-white text-xs font-bold rounded-full">
        {index + 1}
      </div>
      
      <button 
        type="button" 
        onClick={() => onRemove(index)} 
        className="absolute top-2 right-2 text-red-400 hover:text-red-300 p-1 bg-gray-600 rounded-full"
        title="Rimuovi Esercizio"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
      
      <div>
        <label htmlFor={`ex-name-${index}`} className="mb-1 block text-sm font-medium text-gray-300">Nome Esercizio</label>
        <input 
          type="text" 
          id={`ex-name-${index}`} 
          value={exercise.name} 
          onChange={(e) => onChange(index, 'name', e.target.value)}
          className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-primary focus:border-primary outline-none" 
          placeholder="es., Panca Piana"
        />
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-300">Serie e Ripetizioni (per esercizi con peso):</h4>
        {exercise.setDetails && exercise.setDetails.map((set, setIdx) => (
          <ExerciseSetRow 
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
          className="text-sm text-primary hover:text-blue-300 flex items-center py-1 px-2 border border-dashed border-gray-500 hover:border-primary rounded"
        >
          <PlusIcon className="mr-1 h-4 w-4" /> Aggiungi Set
        </button>
      </div>
      
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor={`ex-duration-${index}`} className="mb-1 block text-sm font-medium text-gray-300">Durata Lavoro (sec)</label>
          <input 
            type="number" 
            id={`ex-duration-${index}`} 
            value={exercise.duration || ''} 
            onChange={(e) => onChange(index, 'duration', e.target.value === '' ? undefined : parseInt(e.target.value))}
            className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-primary focus:border-primary outline-none" 
            placeholder="es., 60 (per plank)"
          />
           <span className="text-xs text-gray-400">(Per es. a tempo)</span>
        </div>
         { (typeof exercise.duration === 'number' && exercise.duration > 0) && (
          <div>
            <label htmlFor={`ex-timedsets-${index}`} className="mb-1 block text-sm font-medium text-gray-300">Numero Serie a Tempo</label>
            <input 
              type="number" 
              id={`ex-timedsets-${index}`} 
              value={exercise.timedSets || ''} 
              onChange={(e) => onChange(index, 'timedSets', e.target.value === '' ? undefined : parseInt(e.target.value))}
              className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-primary focus:border-primary outline-none" 
              placeholder="es., 3"
              min="1"
            />
          </div>
        )}
        <div>
          <label htmlFor={`ex-pause-${index}`} className="mb-1 block text-sm font-medium text-gray-300">Pausa (sec)</label>
          <input 
            type="number" 
            id={`ex-pause-${index}`} 
            value={exercise.pause || ''} 
            onChange={(e) => onChange(index, 'pause', e.target.value === '' ? undefined : parseInt(e.target.value))}
            className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-primary focus:border-primary outline-none" 
            placeholder="es., 60"
          />
           <span className="text-xs text-gray-400">(Post-esercizio o tra serie a tempo)</span>
        </div>
      </div>
      <div>
        <label htmlFor={`ex-notes-${index}`} className="mb-1 block text-sm font-medium text-gray-300">Note Esercizio</label>
        <textarea 
          id={`ex-notes-${index}`} 
          value={exercise.notes || ''} 
          onChange={(e) => onChange(index, 'notes', e.target.value)}
          className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-primary focus:border-primary outline-none" 
          rows={2}
          placeholder="es., Concentrati sulla forma, negative lente"
        ></textarea>
      </div>
      
      <div>
        <label htmlFor={`ex-imageUrl-${index}`} className="mb-1 block text-sm font-medium text-gray-300">Link Immagine (Opzionale)</label>
        <input 
          type="url" 
          id={`ex-imageUrl-${index}`} 
          value={exercise.imageUrl || ''} 
          onChange={(e) => onChange(index, 'imageUrl', e.target.value)}
          className="w-full p-2 bg-gray-600 text-gray-100 border border-gray-500 rounded-md focus:ring-primary focus:border-primary outline-none" 
          placeholder="https://esempio.com/immagine-esercizio.jpg"
        />
        <p className="text-xs text-gray-400 mt-1">Incolla qui il link di un'immagine o video che mostri come eseguire l'esercizio (YouTube, MP4, JPG, PNG, ecc.)</p>
      </div>

      <div className="exercise-details">
        <h3 className="mb-1 text-sm font-medium text-gray-300">Anteprima Immagine</h3>
        <ExerciseImages 
          exercise={exercise} 
        />
      </div>
    </div>
  );
};


export const WorkoutTemplateForm: React.FC = () => {
  const context = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();
  const { templateId } = useParams<{ templateId?: string }>();
  
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const convertToNewFormatIfNeeded = useCallback((exercise: Exercise): Exercise => {
    let newSetDetails: SetDetail[] = (exercise.setDetails || []).map(sd => ({
      ...sd, 
      id: sd.id || generateId(),
      // Migrazione automatica: se esiste weight ma non weight1/weight2, copia weight in weight1
      weight1: sd.weight1 !== undefined ? sd.weight1 : (sd.weight !== undefined ? sd.weight : undefined),
      weight2: sd.weight2 !== undefined ? sd.weight2 : undefined
    }));

    // If setDetails is empty AND old fields 'sets', 'reps', 'weight' exist, convert them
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
      id: exercise.id || generateId(), // Ensure exercise has an ID
      setDetails: newSetDetails,
      timedSets: typeof exercise.timedSets === 'number' ? exercise.timedSets : undefined,
      order: exercise.order !== undefined ? exercise.order : 0, // Ensure order is set
      // Clear old fields after potential conversion or if new format is already in use
      sets: undefined, 
      reps: undefined, 
      weight: undefined 
    };
  }, []);


  useEffect(() => {
    const aiGeneratedTemplate = location.state?.aiGeneratedTemplate as WorkoutTemplate | undefined;

    if (aiGeneratedTemplate) {
      setTemplateName(aiGeneratedTemplate.name);
      setTemplateDescription(aiGeneratedTemplate.description || '');
      const exercisesWithOrder = aiGeneratedTemplate.exercises
        .map((ex) => convertToNewFormatIfNeeded(JSON.parse(JSON.stringify(ex))))
        .map((ex, index) => ({ ...ex, order: ex.order !== undefined ? ex.order : index }));
      setExercises(exercisesWithOrder);
      setIsEditing(false); // This is a new template based on AI suggestion
      // Clear location state to prevent re-populating if the user navigates away and back
      window.history.replaceState({}, document.title);
    } else if (templateId && context?.getTemplateById) {
      const existingTemplate = context.getTemplateById(templateId);
      if (existingTemplate) {
        setTemplateName(existingTemplate.name);
        setTemplateDescription(existingTemplate.description || '');
        // Deep copy exercises and ensure conversion for each, with proper ordering
        const exercisesWithOrder = existingTemplate.exercises
          .map((ex) => convertToNewFormatIfNeeded(JSON.parse(JSON.stringify(ex))))
          .map((ex, index) => ({ ...ex, order: ex.order !== undefined ? ex.order : index }));
        setExercises(exercisesWithOrder);
        setIsEditing(true);
      } else {
        // If template not found, redirect to prevent errors
        console.warn(`Template with id ${templateId} not found. Redirecting.`);
        navigate('/', {replace: true}); 
      }
    } else {
      // New template, add one default empty exercise with one empty setDetail
      setExercises([{ 
        id: generateId(), 
        name: '', 
        setDetails: [{id: generateId(), reps: undefined, weight1: undefined, weight2: undefined}], 
        timedSets: undefined,
        order: 0
      }]);
      setIsEditing(false);
      setTemplateName('');
      setTemplateDescription('');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId, context?.getTemplateById, navigate, convertToNewFormatIfNeeded]);


  if (!context) return <p>Caricamento contesto...</p>;

  const handleExerciseChange = (index: number, field: keyof Exercise, value: any) => {
    const newExercises = [...exercises];
    (newExercises[index] as any)[field] = value;
     // If duration is removed or set to 0, also clear timedSets
    if (field === 'duration' && (!value || value <= 0)) {
        newExercises[index].timedSets = undefined;
    }
    // If timedSets is set, ensure duration is also set (default to 1 if not) or clear timedSets if duration is invalid
    if (field === 'timedSets' && value && value > 0 && (!newExercises[index].duration || newExercises[index].duration! <= 0)) {
        // Optionally, could set a default duration here, or just let validation handle it.
        // For now, if user sets timedSets, we assume they will also set a valid duration.
        // Or, more robustly: if duration is invalid, clear timedSets
         newExercises[index].timedSets = undefined; 
         alert("Per impostare 'Numero Serie a Tempo', è necessario specificare una 'Durata Lavoro (sec)' valida e maggiore di zero.");
    }
    setExercises(newExercises);
  };

  const handleSetDetailChange = (exerciseIndex: number, setIndex: number, field: keyof SetDetail, value: string | number | undefined) => {
    const newExercises = [...exercises];
    const exercise = newExercises[exerciseIndex];
    if (exercise) { // Check if exercise exists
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
    if (exercise) { // Check if exercise exists
        const newSetDetails = [...(exercise.setDetails || [])];
        newSetDetails.push({ id: generateId(), reps: undefined, weight1: undefined, weight2: undefined }); // Add an empty set with undefined reps/weight
        exercise.setDetails = newSetDetails;
        setExercises(newExercises);
    }
  };

  const removeSetFromExercise = (exerciseIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    const exercise = newExercises[exerciseIndex];
     if (exercise) { // Check if exercise exists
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

  // Handle drag end for reordering exercises
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setExercises((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over?.id);

        const newItems = arrayMove(items, oldIndex, newIndex);
        
        // Update order field for all exercises
        return newItems.map((exercise, index) => ({
          ...exercise,
          order: index
        }));
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateName.trim()) {
      alert("Il nome del modello è obbligatorio.");
      return;
    }
    if (exercises.some(ex => !ex.name.trim())) {
      alert("Tutti gli esercizi devono avere un nome.");
      return;
    }
     if (exercises.length === 0) {
      alert("Il modello deve contenere almeno un esercizio.");
      return;
    }


    const processedExercises = exercises.map((ex, index) => {
      const duration = ex.duration === undefined || isNaN(ex.duration) || ex.duration <= 0 ? undefined : Number(ex.duration);
      let timedSets = ex.timedSets === undefined || isNaN(ex.timedSets) || ex.timedSets <=0 ? undefined : Number(ex.timedSets);
      
      // If there's no valid duration, timedSets should also be undefined.
      if (!duration) {
        timedSets = undefined;
      }
      // If there IS a duration but no timedSets specified, default it to 1 if it was intended as a timed exercise.
      // However, if setDetails are present, it's not a purely timed exercise.
      // This logic primarily cleans up for saving.
      if (duration && timedSets === undefined && (!ex.setDetails || ex.setDetails.length === 0)) {
         // It's a single timed effort. Could set timedSets = 1, but leaving as undefined is also fine.
         // Or, better, only set timedSets if > 1. If 1, it's implied by duration.
         // For storage, only store timedSets if it's > 0 and duration is also > 0.
      }


      return {
      ...ex,
      id: ex.id || generateId(),
      order: ex.order !== undefined ? ex.order : index, // Ensure order is preserved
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
    }}).map(ex => { 
        if (ex.setDetails.length === 0 && ex.duration === undefined) {
            // This case should ideally be caught by more specific validation.
            // For now, if an exercise has a name but no details, it will be saved.
            // A better approach would be to alert the user.
            // Example validation:
            // if (!ex.name) return null; // Silently filter out if no name either
            // if (ex.setDetails.length === 0 && (ex.duration === undefined || ex.duration <= 0)) {
            //   alert(`L'esercizio "${ex.name}" non ha serie definite né una durata valida. Sarà rimosso o ignorato.`);
            //   return null; 
            // }
        }
        return ex;
    }).filter(ex => ex !== null) as Exercise[];


    const newTemplate: WorkoutTemplate = {
      id: isEditing && templateId ? templateId : generateId(),
      name: templateName.trim(),
      description: templateDescription.trim() || undefined,
      exercises: processedExercises,
    };

    if (isEditing) {
      context.updateTemplate(newTemplate);
    } else {
      context.addTemplate(newTemplate);
    }
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-3xl rounded-lg bg-gray-800 p-6 shadow-xl md:p-8">
      <h2 className="text-primary mb-6 text-3xl font-bold">{isEditing ? 'Modifica' : 'Crea Nuovo'} Modello di Allenamento</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="templateName" className="mb-1 block text-sm font-medium text-gray-300">Nome Modello</label>
          <input
            type="text"
            id="templateName"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="w-full p-3 bg-gray-700 text-gray-100 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
            placeholder="es., Forza Corpo Intero A"
            required
            aria-required="true"
          />
        </div>
        <div>
          <label htmlFor="templateDescription" className="mb-1 block text-sm font-medium text-gray-300">Descrizione (Opzionale)</label>
          <textarea
            id="templateDescription"
            value={templateDescription}
            onChange={(e) => setTemplateDescription(e.target.value)}
            className="w-full p-3 bg-gray-700 text-gray-100 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
            rows={3}
            placeholder="es., Focus su movimenti composti, 3 volte a settimana."
          />
        </div>

        <h3 className="border-t border-gray-700 pt-4 text-xl font-semibold text-gray-200">Esercizi</h3>
        
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={exercises.map(ex => ex.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {exercises.map((ex, index) => (
                <SortableExerciseItem 
                  key={ex.id || `exercise-${index}`}
                  exercise={ex} 
                  index={index} 
                  onChange={handleExerciseChange} 
                  onSetDetailChange={handleSetDetailChange}
                  onAddSet={addSetToExercise}
                  onRemoveSet={removeSetFromExercise}
                  onRemove={removeExercise}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        <button
          type="button"
          onClick={addExercise}
          className="mt-2 flex w-full items-center justify-center rounded-md border border-dashed border-gray-600 px-4 py-2 text-gray-400 transition-colors hover:border-gray-500 hover:text-gray-200"
          aria-label="Aggiungi un nuovo esercizio al modello"
        >
          <PlusIcon className="mr-2 h-5 w-5" /> Aggiungi Esercizio
        </button>

        <div className="flex justify-end space-x-3 border-t border-gray-700 pt-6">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="py-2 px-4 bg-gray-600 hover:bg-gray-500 text-gray-200 font-semibold rounded-md transition-colors"
          >
            Annulla
          </button>
          <button
            type="submit"
            className="bg-primary rounded-md px-6 py-2 font-semibold text-white transition-colors hover:bg-blue-700"
          >
            {isEditing ? 'Salva Modifiche' : 'Crea Modello'}
          </button>
        </div>
      </form>
    </div>
  );
};
