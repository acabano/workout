import React, { useState, useRef } from 'react';
import { WorkoutTemplate } from '../types';
import { EyeIcon, PencilIcon, TrashIcon, DuplicateIcon, ArchiveIcon, DragHandleIcon } from './IconComponents';

interface DraggableTemplateListProps {
  templates: WorkoutTemplate[];
  onReorder: (reorderedTemplates: WorkoutTemplate[]) => void;
  onView: (templateId: string) => void;
  onEdit: (templateId: string) => void;
  onDelete: (templateId: string) => void;
  onDuplicate: (templateId: string) => void;
  onToggleArchive: (templateId: string) => void;
  title: string;
  showArchiveButton?: boolean;
  archiveButtonText?: string;
  archiveButtonIcon?: React.ReactNode;
}

export const DraggableTemplateList: React.FC<DraggableTemplateListProps> = ({
  templates,
  onReorder,
  onView,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleArchive,
  title,
  showArchiveButton = true,
  archiveButtonText = "Archivia Modello",
  archiveButtonIcon = <ArchiveIcon className="w-5 h-5" />
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const dragRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', ''); // Necessario per Firefox
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newTemplates = [...templates];
    const draggedTemplate = newTemplates[draggedIndex];
    
    // Rimuovi il template trascinato dalla posizione originale
    newTemplates.splice(draggedIndex, 1);
    
    // Inserisci il template nella nuova posizione
    newTemplates.splice(dropIndex, 0, draggedTemplate);
    
    // Aggiorna l'ordine dei template
    const reorderedTemplates = newTemplates.map((template, index) => ({
      ...template,
      order: index
    }));

    onReorder(reorderedTemplates);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  if (templates.length === 0) {
    return (
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
        {title && <h2 className="text-2xl font-semibold text-gray-100 mb-4">{title}</h2>}
        <p className="text-gray-400">Nessun modello di allenamento disponibile.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {templates.map((template, index) => (
        <div
          key={template.id}
          ref={dragRef}
          draggable
          onDragStart={(e) => handleDragStart(e, index)}
          onDragOver={(e) => handleDragOver(e, index)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, index)}
          onDragEnd={handleDragEnd}
          className={`
            bg-gray-700 p-4 rounded-md shadow-md flex justify-between items-center cursor-move
            transition-all duration-200
            ${draggedIndex === index ? 'opacity-50 scale-95' : ''}
            ${dragOverIndex === index && draggedIndex !== index ? 'border-2 border-dashed border-blue-400 bg-blue-900/20' : ''}
            hover:bg-gray-650
          `}
        >
          <div className="flex items-center space-x-3">
            <div className="text-gray-400 hover:text-gray-300 transition-colors">
              <DragHandleIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-primary">{template.name}</h3>
              <p className="text-sm text-gray-300">{template.exercises.length} esercizi</p>
              {template.description && <p className="text-xs text-gray-400 mt-1">{template.description}</p>}
            </div>
          </div>
          <div className="flex space-x-1 sm:space-x-2">
            <button 
              onClick={() => onView(template.id)} 
              className="p-2 text-blue-400 hover:text-blue-300 transition-colors" 
              title="Visualizza Dettagli"
            >
              <EyeIcon className="w-5 h-5"/>
            </button>
            <button 
              onClick={() => onEdit(template.id)} 
              className="p-2 text-yellow-400 hover:text-yellow-300 transition-colors" 
              title="Modifica Modello"
            >
              <PencilIcon className="w-5 h-5"/>
            </button>
            <button 
              onClick={() => onDuplicate(template.id)} 
              className="p-2 text-green-400 hover:text-green-300 transition-colors" 
              title="Duplica Modello"
            >
              <DuplicateIcon className="w-5 h-5"/>
            </button>
            {showArchiveButton && (
              <button 
                onClick={() => onToggleArchive(template.id)} 
                className="p-2 text-gray-400 hover:text-gray-300 transition-colors" 
                title={archiveButtonText}
              >
                {archiveButtonIcon}
              </button>
            )}
            <button 
              onClick={() => onDelete(template.id)} 
              className="p-2 text-red-400 hover:text-red-300 transition-colors" 
              title="Elimina Modello"
            >
              <TrashIcon className="w-5 h-5"/>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
