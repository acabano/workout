import { WorkoutTemplate, LoggedWorkout, User } from '../types';

export interface ExportedData {
  username: string;
  templates: WorkoutTemplate[];
  loggedWorkouts: LoggedWorkout[];
}

export class WorkoutService {
  /**
   * Crea una stringa JSON dai dati forniti e avvia il download del file.
   * @param username - Il nome dell'utente per cui esportare i dati.
   * @param templates - Array di modelli di allenamento.
   * @param loggedWorkouts - Array di allenamenti registrati.
   */
  static exportData(username: string, templates: WorkoutTemplate[], loggedWorkouts: LoggedWorkout[]): void {
    const dataToSave: ExportedData = {
      username,
      templates,
      loggedWorkouts,
    };
    const jsonString = JSON.stringify(dataToSave, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `dati_allenamento_${username.replace(/\s+/g, '_') || 'utente'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
    console.log("Dati esportati per l'utente:", username);
  }

  /**
   * Parsa una stringa JSON (contenuto di un file) e la valida.
   * @param jsonString - La stringa JSON da parsare.
   * @returns Un oggetto ExportedData se il parsing ha successo e la struttura è valida, altrimenti null.
   */
  static parseImportedData(jsonString: string): ExportedData | null {
    try {
      const data = JSON.parse(jsonString);
      // Validazione base della struttura
      if (
        data &&
        typeof data.username === 'string' &&
        Array.isArray(data.templates) &&
        Array.isArray(data.loggedWorkouts)
      ) {
        // Si potrebbero aggiungere validazioni più profonde per ogni template/log
        console.log("Dati importati parsati con successo per l'utente:", data.username);
        return data as ExportedData;
      }
      console.error('Dati importati non validi: struttura non corretta.');
      return null;
    } catch (error) {
      console.error('Errore nel parsing del file JSON importato:', error);
      return null;
    }
  }
}
