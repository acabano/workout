import React from 'react';
import { SetDetail } from '../types';
import { TrashIcon } from './IconComponents';

export const ExerciseSetRow: React.FC<{
    set: SetDetail;
    setIndex: number;
    exerciseIndex: number;
    onChange: (exerciseIndex: number, setIndex: number, field: keyof SetDetail, value: string | number) => void;
    onRemove: (exerciseIndex: number, setIndex: number) => void;
}> = ({ set, setIndex, exerciseIndex, onChange, onRemove }) => {
    return (
        <div className="flex items-center space-x-2 rounded bg-gray-600 p-2"> {/* Changed bg-gray-650 to bg-gray-600 for consistency */}
            <span className="w-12 flex-shrink-0 text-sm text-gray-400">Set {setIndex + 1}</span>
            <input
                type="number"
                value={set.reps || ''}
                onChange={(e) => onChange(exerciseIndex, setIndex, 'reps', e.target.value === '' ? undefined : parseInt(e.target.value))}
                className="w-full p-1.5 bg-gray-500 text-gray-100 border border-gray-400 rounded-md focus:ring-primary focus:border-primary outline-none text-sm"
                placeholder="Reps"
                aria-label={`Reps for set ${setIndex + 1}`} />
            <input
                type="number"
                step="0.01"
                value={set.weight1 || ''}
                onChange={(e) => onChange(exerciseIndex, setIndex, 'weight1', e.target.value === '' ? undefined : parseFloat(e.target.value))}
                className="w-full p-1.5 bg-gray-500 text-gray-100 border border-gray-400 rounded-md focus:ring-primary focus:border-primary outline-none text-sm"
                placeholder="Peso 1"
                aria-label={`Weight 1 for set ${setIndex + 1}`} />
            <input
                type="number"
                step="0.01"
                value={set.weight2 || ''}
                onChange={(e) => onChange(exerciseIndex, setIndex, 'weight2', e.target.value === '' ? undefined : parseFloat(e.target.value))}
                className="w-full p-1.5 bg-gray-500 text-gray-100 border border-gray-400 rounded-md focus:ring-primary focus:border-primary outline-none text-sm"
                placeholder="Peso 2"
                aria-label={`Weight 2 for set ${setIndex + 1}`} />
            <button
                type="button"
                onClick={() => onRemove(exerciseIndex, setIndex)}
                className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"
                title="Rimuovi Set"
            >
                <TrashIcon className="h-4 w-4" />
            </button>
        </div>
    );
};
