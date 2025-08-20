
import React, { useContext, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import { LoggedWorkout, WorkoutTemplate } from '../types';
import { CalendarIcon, PlusIcon, ClipboardIcon, EyeIcon, PencilIcon, TrashIcon, SparklesIcon, DuplicateIcon, ArchiveIcon, UnarchiveIcon } from './IconComponents';
import { DraggableTemplateList } from './DraggableTemplateList';

const CalendarDay: React.FC<{ date: Date, loggedWorkout?: LoggedWorkout, onSelectDate: () => void }> = ({ date, loggedWorkout, onSelectDate }) => {
  const isToday = new Date().toDateString() === date.toDateString();

  return (
    <div 
      className={`p-2 border border-gray-700 aspect-square flex flex-col items-center justify-center cursor-pointer hover:bg-gray-700 transition-colors
        ${isToday ? 'bg-blue-800 border-blue-500' : 'bg-gray-800'}
        ${loggedWorkout ? 'border-green-500' : ''}`}
      onClick={onSelectDate}
    >
      <span className={`font-semibold ${isToday ? 'text-white' : 'text-gray-300'}`}>{date.getDate()}</span>
      {loggedWorkout && <ClipboardIcon className="w-4 h-4 text-green-400 mt-1" />}
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const context = useContext(AppContext);
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const date = new Date(year, month, 1);
    const days: Date[] = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  }, [currentMonth]);

  const firstDayOfMonth = useMemo(() => {
    let day = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
    return (day === 0) ? 6 : day -1; 
  }, [currentMonth]);

  if (!context) return <p className="text-center text-red-500">Errore: Contesto applicazione non disponibile.</p>;
  const { templates, loggedWorkouts, deleteTemplate, updateTemplate, duplicateTemplate, reorderTemplates } = context;

  const activeTemplates = useMemo(() => 
    templates
      .filter(t => !t.isDisabled)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), 
    [templates]
  );
  const archivedTemplates = useMemo(() => 
    templates
      .filter(t => t.isDisabled)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), 
    [templates]
  );

  const handleSelectDate = (date: string, log?: LoggedWorkout) => {
    if (log) {
      navigate(`/view-log/${log.id}`);
    } else {
      navigate(`/log-workout/${date}`);
    }
  };
  
  const handlePrevMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };
  
  const handleDeleteTemplate = (id: string) => {
    if (window.confirm("Sei sicuro di voler eliminare questo modello? Questa azione è irreversibile.")) {
        deleteTemplate(id);
    }
  };

  const handleDuplicateTemplate = (id: string) => {
    const newTemplateId = duplicateTemplate(id);
    if (newTemplateId) {
        navigate(`/edit-template/${newTemplateId}`);
    }
  };

  const handleToggleArchiveTemplate = (id: string) => {
    const template = templates.find(t => t.id === id);
    if (template) {
        updateTemplate({ ...template, isDisabled: !template.isDisabled });
    }
  };

  const dayNames = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];


  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-4 justify-between items-center">
        <h1 className="text-3xl font-bold text-primary">Bacheca Allenamenti</h1>
        <div className="flex flex-wrap gap-2">
            <Link 
              to="/ai-generator"
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-md flex items-center transition-colors"
            >
              <SparklesIcon className="w-5 h-5 mr-2" /> Crea Piano con AI
            </Link>
            <Link 
              to="/log-workout"
              className="bg-accent hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-md flex items-center transition-colors"
            >
              <PlusIcon className="w-5 h-5 mr-2" /> Registra Allenamento
            </Link>
        </div>
      </div>

      {/* Calendar Section */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <button onClick={handlePrevMonth} className="p-2 rounded-md hover:bg-gray-700 transition-colors">&lt; Prec</button>
          <h2 className="text-xl font-semibold text-gray-100">
            {currentMonth.toLocaleString('it-IT', { month: 'long', year: 'numeric' })}
          </h2>
          <button onClick={handleNextMonth} className="p-2 rounded-md hover:bg-gray-700 transition-colors">Succ &gt;</button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {dayNames.map(day => (
            <div key={day} className="text-center font-medium text-gray-400 text-sm py-2">{day}</div>
          ))}
          {Array(firstDayOfMonth).fill(null).map((_, i) => <div key={`empty-${i}`} className="border border-transparent"></div>)}
          {daysInMonth.map(day => {
            const year = day.getFullYear();
            const month = (day.getMonth() + 1).toString().padStart(2, '0');
            const dayOfMonth = day.getDate().toString().padStart(2, '0');
            const dateString = `${year}-${month}-${dayOfMonth}`;
            const log = loggedWorkouts.find(lw => lw.date === dateString);
            return <CalendarDay key={dateString} date={day} loggedWorkout={log} onSelectDate={() => handleSelectDate(dateString, log)} />;
          })}
        </div>
      </div>

      {/* Workout Templates Section */}
      <div className="space-y-6">
        {/* Template Attivi con Drag and Drop */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-100">I Miei Modelli di Allenamento</h2>
            <Link 
              to="/create-template"
              className="bg-primary hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md flex items-center transition-colors text-sm"
            >
              <PlusIcon className="w-4 h-4 mr-2" /> Crea Nuovo Modello
            </Link>
          </div>
          {activeTemplates.length === 0 ? (
            <p className="text-gray-400">Nessun modello di allenamento attivo. <Link to="/create-template" className="text-primary hover:underline">Creane uno ora!</Link></p>
          ) : (
            <>
              <p className="text-sm text-gray-400 mb-4">
                💡 <strong>Drag & Drop:</strong> Trascina i modelli per riordinarli. L'ordine verrà mantenuto anche nelle dropdown quando registri un nuovo allenamento.
              </p>
              <DraggableTemplateList
                templates={activeTemplates}
                onReorder={reorderTemplates}
                onView={(templateId) => navigate(`/template/${templateId}`)}
                onEdit={(templateId) => navigate(`/edit-template/${templateId}`)}
                onDelete={handleDeleteTemplate}
                onDuplicate={handleDuplicateTemplate}
                onToggleArchive={handleToggleArchiveTemplate}
                title=""
              />
            </>
          )}
        </div>

        {/* Template Archiviati */}
        {archivedTemplates.length > 0 && (
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
            <h3 className="text-xl font-semibold text-gray-400 mb-4">Modelli Archiviati</h3>
            <ul className="space-y-3">
              {archivedTemplates.map(template => (
                <li key={template.id} className="bg-gray-900/50 p-4 rounded-md shadow-md flex justify-between items-center opacity-70 hover:opacity-100 transition-opacity">
                   <div>
                    <h3 className="text-lg font-semibold text-primary">{template.name}</h3>
                    <p className="text-sm text-gray-400">{template.exercises.length} esercizi</p>
                  </div>
                  <div className="flex space-x-1 sm:space-x-2">
                    <button onClick={() => navigate(`/template/${template.id}`)} className="p-2 text-blue-500 hover:text-blue-400 transition-colors" title="Visualizza Dettagli"><EyeIcon className="w-5 h-5"/></button>
                    <button onClick={() => navigate(`/edit-template/${template.id}`)} className="p-2 text-yellow-500 hover:text-yellow-400 transition-colors" title="Modifica Modello"><PencilIcon className="w-5 h-5"/></button>
                    <button onClick={() => handleDuplicateTemplate(template.id)} className="p-2 text-green-500 hover:text-green-400 transition-colors" title="Duplica Modello"><DuplicateIcon className="w-5 h-5"/></button>
                    <button onClick={() => handleToggleArchiveTemplate(template.id)} className="p-2 text-green-400 hover:text-green-300 transition-colors" title="Riattiva Modello"><UnarchiveIcon className="w-5 h-5"/></button>
                    <button onClick={() => handleDeleteTemplate(template.id)} className="p-2 text-red-500 hover:text-red-400 transition-colors" title="Elimina Modello"><TrashIcon className="w-5 h-5"/></button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
