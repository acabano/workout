import React, { useContext, useState, useMemo } from 'react';
import { AppContext } from '../App';
import { LoggedWorkout, Exercise, SetDetail } from '../types';
import { PencilIcon, TrashIcon } from './IconComponents';
import { useNavigate, Link } from 'react-router-dom'; // Added Link import
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ExerciseStats {
  name: string;
  totalSets: number;
  totalReps: number;
  totalWeightLifted: number; // Sum of (reps * weight) for each set
  count: number; // How many times the exercise (by name) was performed
  totalDuration: number; // Sum of durations for timed exercises (duration * timedSets)
}

const ExerciseDetail: React.FC<{exercise: Exercise}> = ({ exercise }) => {
  const hasSetDetailsWithContent = exercise.setDetails && exercise.setDetails.length > 0 &&
  exercise.setDetails.some(set => typeof set.reps === 'number' || typeof set.weight === 'number' || typeof set.weight1 === 'number' || typeof set.weight2 === 'number');

  return (
    <div className="ml-4 p-2 bg-gray-600 rounded text-xs">
      <p className="font-semibold text-gray-100">{exercise.name}</p>
      {hasSetDetailsWithContent ? (
        <div className="mt-1 space-y-0.5">
          {exercise.setDetails.map((set, index) => (
            <div key={set.id || `log-set-${index}`}> {/* Use stable key */}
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
         <p>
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
         <p className="text-gray-400 italic">Nessun dettaglio di serie (con reps/peso) o durata registrato.</p>
      )}
      
      {/* Show general pause only if not already described in timed sets format or if it's a rep/weight exercise */}
      {!(typeof exercise.duration === 'number' && exercise.duration > 0 && typeof exercise.timedSets === 'number' && exercise.timedSets > 1 && typeof exercise.pause === 'number' && exercise.pause > 0) &&
         typeof exercise.pause === 'number' && exercise.pause > 0 && !hasSetDetailsWithContent && !(typeof exercise.duration === 'number' && exercise.duration > 0) &&
        <p>Pausa generale: {exercise.pause}s</p>
      }
      {exercise.notes && <p className="mt-1 text-gray-400"><em>Note: {exercise.notes}</em></p>}
    </div>
  );
};


const LoggedWorkoutItem: React.FC<{log: LoggedWorkout; onDelete: (id: string) => void; onEdit: (id: string) => void;}> = ({ log, onDelete, onEdit }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <li className="bg-gray-700 p-4 rounded-md shadow">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-lg font-semibold text-accent">{new Date(log.date + 'T00:00:00Z').toLocaleDateString('it-IT', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
          {log.templateName && <p className="text-sm text-gray-400">Modello: {log.templateName}</p>}
          {typeof log.duration === 'number' && log.duration > 0 && <p className="text-xs text-gray-400">Durata Totale Sessione: {log.duration} min</p>}
        </div>
        <div className="flex items-center space-x-2">
           <button onClick={() => onEdit(log.id)} className="p-1 text-yellow-400 hover:text-yellow-300" title="Modifica Registrazione" aria-label={`Modifica registrazione del ${log.date}`}><PencilIcon className="w-5 h-5"/></button>
           <button onClick={() => onDelete(log.id)} className="p-1 text-red-400 hover:text-red-300" title="Elimina Registrazione" aria-label={`Elimina registrazione del ${log.date}`}><TrashIcon className="w-5 h-5"/></button>
          <button onClick={() => setExpanded(!expanded)} className="text-gray-400 hover:text-gray-200 text-sm" aria-expanded={expanded}>
            {expanded ? 'Nascondi Dettagli' : 'Mostra Dettagli'}
          </button>
        </div>
      </div>
      {expanded && (
        <div className="mt-3 space-y-2 border-t border-gray-600 pt-3">
          {log.notes && <p className="text-sm text-gray-300 mb-2"><strong>Note Generali Sessione:</strong> {log.notes}</p>}
          <h4 className="text-md font-medium text-gray-200">Esercizi Svolti:</h4>
          {log.exercises.length > 0 ? (
            <ul className="space-y-1">
              {log.exercises
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((ex, index) => (
                  <li key={ex.id} className="flex items-start space-x-2">
                    <span className="text-xs text-gray-500 font-mono flex-shrink-0 mt-0.5">{index + 1}.</span>
                    <ExerciseDetail exercise={ex} />
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400">Nessun esercizio registrato per questa sessione.</p>
          )}
        </div>
      )}
    </li>
  );
}


export const StatsView: React.FC = () => {
  const context = useContext(AppContext);
  const navigate = useNavigate();

  if (!context) return <p>Caricamento contesto...</p>;
  const { loggedWorkouts, deleteLoggedWorkout } = context;

  const handleDelete = (logId: string) => {
    if (window.confirm("Sei sicuro di voler eliminare questa registrazione di allenamento?")) {
      deleteLoggedWorkout(logId);
    }
  };
  
  const handleEdit = (logId: string) => {
    navigate(`/edit-log/${logId}`);
  };

  const totalWorkouts = loggedWorkouts.length;
  
  const exerciseStats = useMemo(() => {
    const stats: {[key: string]: ExerciseStats} = {};
    loggedWorkouts.forEach(log => {
      log.exercises.forEach(ex => {
        if (!stats[ex.name]) {
          stats[ex.name] = { name: ex.name, totalSets: 0, totalReps: 0, totalWeightLifted: 0, count: 0, totalDuration: 0 };
        }
        stats[ex.name].count += 1;

        if (ex.setDetails && ex.setDetails.length > 0) {
          const performedSets = ex.setDetails.filter(set => typeof set.reps === 'number' || typeof set.weight === 'number' || typeof set.weight1 === 'number' || typeof set.weight2 === 'number');
          stats[ex.name].totalSets += performedSets.length;

          performedSets.forEach(set => {
            const reps = typeof set.reps === 'number' ? set.reps : 0;
            // Usa weight1 se disponibile, altrimenti weight2, altrimenti il vecchio weight
            const weight = typeof set.weight1 === 'number' ? set.weight1 : 
                          typeof set.weight2 === 'number' ? set.weight2 : 
                          typeof set.weight === 'number' ? set.weight : 0;
            stats[ex.name].totalReps += reps;
            stats[ex.name].totalWeightLifted += reps * weight;
          });
        } else if (typeof ex.duration === 'number' && ex.duration > 0) {
          const rounds = typeof ex.timedSets === 'number' && ex.timedSets > 0 ? ex.timedSets : 1;
          stats[ex.name].totalSets += rounds;
          stats[ex.name].totalDuration += ex.duration * rounds; // Duration is per round, so multiply by rounds
        }
      });
    });
    return Object.values(stats).sort((a,b) => b.count - a.count); // Sort by most frequently performed
  }, [loggedWorkouts]);

  const totalOverallReps = useMemo(() => {
    return exerciseStats.reduce((sum, ex) => sum + ex.totalReps, 0);
  }, [exerciseStats]);
  
  const totalOverallWeight = useMemo(() => {
    return exerciseStats.reduce((sum, ex) => sum + ex.totalWeightLifted, 0);
  }, [exerciseStats]);

  const monthlyWorkoutCounts = useMemo(() => {
    const counts: {[key: string]: number} = {};
    loggedWorkouts.forEach(log => {
      const date = new Date(log.date + 'T00:00:00Z'); 
      const monthYear = date.toLocaleDateString('it-IT', { year: 'numeric', month: 'short', timeZone: 'UTC' });
      counts[monthYear] = (counts[monthYear] || 0) + 1;
    });
    
    const monthOrderIt = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

    return Object.entries(counts)
      .map(([name, value]) => ({ name, workouts: value }))
      .sort((a,b) => {
        const [aMonthStr, aYearStr] = a.name.split('. '); 
        const [bMonthStr, bYearStr] = b.name.split('. ');
        
        const aYear = parseInt(aYearStr);
        const bYear = parseInt(bYearStr);
        const aMonth = monthOrderIt.indexOf(aMonthStr.replace('.', '').toLowerCase());
        const bMonth = monthOrderIt.indexOf(bMonthStr.replace('.', '').toLowerCase());

        if (aYear !== bYear) return aYear - bYear;
        return aMonth - bMonth;
      });
  }, [loggedWorkouts]);


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-center text-primary">Statistiche Allenamento</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl text-center">
          <h2 className="text-4xl font-bold text-accent">{totalWorkouts}</h2>
          <p className="text-gray-400">Allenamenti Totali</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl text-center">
          <h2 className="text-4xl font-bold text-accent">{exerciseStats.length}</h2>
          <p className="text-gray-400">Esercizi Unici</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl text-center">
           <h2 className="text-4xl font-bold text-accent">
            {totalOverallReps.toLocaleString()}
           </h2>
          <p className="text-gray-400">Ripetizioni Totali</p>
        </div>
         <div className="bg-gray-800 p-6 rounded-lg shadow-xl text-center">
           <h2 className="text-4xl font-bold text-accent">
            {totalOverallWeight.toLocaleString()}
           </h2>
          <p className="text-gray-400">Peso Totale Sollevato (kg/lb)</p>
        </div>
      </div>
      
      {monthlyWorkoutCounts.length > 0 && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
          <h2 className="text-2xl font-semibold text-gray-100 mb-4">Allenamenti per Mese</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyWorkoutCounts} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
              <XAxis dataKey="name" tick={{ fill: '#A0AEC0' }} />
              <YAxis allowDecimals={false} tick={{ fill: '#A0AEC0' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#2D3748', border: '1px solid #4A5568', borderRadius: '0.375rem' }} 
                labelStyle={{ color: '#E2E8F0' }}
                itemStyle={{ color: '#81E6D9' }}
                formatter={(value: number) => [value, 'Allenamenti']}
              />
              <Legend wrapperStyle={{ color: '#A0AEC0' }}/>
              <Bar dataKey="workouts" fill="#38B2AC" name="Numero Allenamenti" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {exerciseStats.length > 0 && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
          <h2 className="text-2xl font-semibold text-gray-100 mb-4">Esercizi Più Frequenti</h2>
           <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-750">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Esercizio</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Volte Svolto</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Set Totali</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Rip. Totali</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Peso Tot. Sollevato</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Durata Tot. (Timed)</th>
                </tr>
              </thead>
              <tbody className="bg-gray-800 divide-y divide-gray-700">
                {exerciseStats.slice(0,10).map(ex => ( // Show top 10
                  <tr key={ex.name}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-100">{ex.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-center">{ex.count}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-center">{ex.totalSets}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-center">{ex.totalReps.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-center">{ex.totalWeightLifted.toLocaleString()} kg/lb</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 text-center">{ex.totalDuration > 0 ? `${(ex.totalDuration / 60).toFixed(1)} min` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


      <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
        <h2 className="text-2xl font-semibold text-gray-100 mb-4">Cronologia Allenamenti Registrati</h2>
        {loggedWorkouts.length === 0 ? (
          <p className="text-gray-400">Nessun allenamento ancora registrato. <Link to="/log-workout" className="text-accent hover:underline">Registrane uno ora!</Link></p>
        ) : (
          <ul className="space-y-4">
            {loggedWorkouts.map(log => (
              <LoggedWorkoutItem key={log.id} log={log} onDelete={handleDelete} onEdit={handleEdit} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};