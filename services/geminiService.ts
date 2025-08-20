import { WorkoutTemplate, AIWorkoutPlanOptions, Exercise } from '../types';

export class GeminiService {
  private static readonly API_KEY = (import.meta as any).env?.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  private static readonly API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

  /**
   * Genera un piano di allenamento personalizzato chiamando direttamente l'API di Google Gemini.
   * @param options - I dati dell'utente per la personalizzazione del piano.
   * @returns Una promessa che si risolve con un oggetto WorkoutTemplate parziale o null in caso di fallimento.
   */
  static async generateWorkoutPlan(options: AIWorkoutPlanOptions): Promise<Partial<WorkoutTemplate> | null> {
    if (!this.API_KEY) {
      throw new Error("API key di Gemini non configurata. Aggiungi VITE_GEMINI_API_KEY al file .env.local");
    }

    const goalMap: { [key: string]: string } = {
      'fat_loss': 'Perdita di grasso e dimagrimento',
      'muscle_gain': 'Guadagno muscolare (ipertrofia)',
      'strength_gain': 'Aumento della forza massima',
      'general_fitness': 'Fitness e benessere generale',
      'endurance': 'Aumento della resistenza cardiovascolare e muscolare'
    };

    const prompt = `
Sei un personal trainer e un preparatore atletico di livello mondiale. Il tuo compito è creare un piano di allenamento eccezionale, sicuro ed efficace per un utente della nostra app di fitness.

Ecco i dettagli dell'utente:
- Sesso: ${options.gender}
- Età: ${options.age} anni
- Altezza: ${options.height} cm
- Peso: ${options.weight} kg
- Livello di esperienza: ${options.experience}
- Obiettivo principale: ${goalMap[options.goal] || options.goal}
- Frequenza di allenamento: ${options.frequency} giorni a settimana
- Attrezzatura disponibile: ${options.equipment}
- Limitazioni fisiche o dolori: ${options.limitations || 'Nessuna specificata'}

ISTRUZIONI CRITICHE:
1.  Crea un modello di allenamento per UNA SINGOLA GIORNATA che sia coerente con la frequenza settimanale. Ad esempio, se l'utente si allena 3 volte a settimana, potresti creare una giornata "Full Body A". Se si allena 4 volte, potresti creare una giornata "Upper Body - Push".
2.  La sicurezza è la priorità numero uno. Analizza attentamente il campo "Limitazioni fisiche" e SELEZIONA ESERCIZI CHE EVITINO ASSOLUTAMENTE DI AGGRAVARE TALI CONDIZIONI. Se l'utente ha mal di schiena, evita stacchi pesanti o squat con bilanciere e propon alternative sicure.
3.  Seleziona tra 5 e 8 esercizi.
4.  La tua risposta DEVE essere un singolo oggetto JSON valido, senza testo o commenti aggiuntivi prima o dopo. Non usare i backtick per il markdown (es. \`\`\`json).

FORMATO JSON OBBLIGATORIO:
{
  "name": "Un nome creativo e motivante per questa giornata di allenamento (es. 'Progetto Forza: Giorno 1', 'Operazione Ipertrofia: Spinta')",
  "description": "Una breve descrizione (1-2 frasi) che riassume l'obiettivo della sessione.",
  "exercises": [
    {
      "name": "Nome completo dell'esercizio",
      "setDetails": [
        { "reps": 10, "weight": null },
        { "reps": 10, "weight": null },
        { "reps": 12, "weight": null }
      ],
      "duration": null,
      "timedSets": null,
      "pause": 60,
      "notes": "Un consiglio breve e utile sulla tecnica corretta o un errore comune da evitare."
    }
  ]
}

REGOLE PER IL JSON:
- "name" (template): Stringa.
- "description": Stringa.
- "exercises": Array di oggetti Esercizio.
- "name" (esercizio): Stringa.
- "setDetails": Array di oggetti Set. Per gli esercizi di forza/ipertrofia, fornisci un numero di serie adeguato (solitamente 3-4).
- "reps": Numero intero. Non usare range (es. 8-12), fornisci un numero specifico.
- "weight": Sempre e solo \`null\`.
- "duration": Lascia \`null\` per esercizi basati su ripetizioni. Usa un numero (secondi) per esercizi a tempo come plank.
- "timedSets": Lascia \`null\` per esercizi basati su ripetizioni.
- "pause": Numero intero di secondi di riposo DOPO aver completato tutte le serie di quell'esercizio.
- "notes": Stringa con un consiglio utile.

Genera il piano ora.
`;

    try {
      const response = await fetch(`${this.API_URL}?key=${this.API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            responseMimeType: "application/json",
          }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Errore di comunicazione con l\'API Gemini.' }));
        throw new Error(errorData.error?.message || `Errore API Gemini: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error("Risposta API non valida");
      }

      let jsonString = data.candidates[0].content.parts[0].text.trim();
      const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
      const match = jsonString.match(fenceRegex);
      if (match && match[2]) {
        jsonString = match[2].trim();
      }
      
      const parsedData = JSON.parse(jsonString);
      
      // Validazione base della struttura ricevuta
      if (parsedData && parsedData.name && Array.isArray(parsedData.exercises)) {
        return parsedData as Partial<WorkoutTemplate>;
      } else {
        console.error("Dati ricevuti dall'API ma con struttura non valida:", parsedData);
        throw new Error("La risposta dall'API non era nel formato atteso.");
      }

    } catch (error) {
      console.error("Errore durante la chiamata all'API Gemini:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Si è verificato un errore di rete o di comunicazione.");
    }
  }

  /**
   * Genera un'immagine per un esercizio usando direttamente l'API di Google Gemini
   * @param exercise - L'esercizio per cui generare l'immagine
   * @returns Una promessa che si risolve con l'URL dell'immagine generata
   */
  static async generateExerciseImage(exercise: Exercise): Promise<string> {
    // Per ora usiamo sempre i placeholder, anche se l'API key è configurata
    // In futuro, quando l'API Gemini supporterà le immagini, potremo usare:
    // if (!this.API_KEY) {
    //   throw new Error("API key di Gemini non configurata. Aggiungi VITE_GEMINI_API_KEY al file .env.local");
    // }

    // Costruisci la descrizione dell'esercizio
    let exerciseDescription = `Esercizio: ${exercise.name}`;
    
    if (exercise.notes) {
      exerciseDescription += `\nNote: ${exercise.notes}`;
    }

    if (exercise.setDetails && exercise.setDetails.length > 0) {
      const setsInfo = exercise.setDetails.map((set, index) => {
        let setInfo = `Set ${index + 1}:`;
        if (set.reps) setInfo += ` ${set.reps} ripetizioni`;
        if (set.weight1 && set.weight2) {
          setInfo += ` con ${set.weight1}-${set.weight2} kg`;
        } else if (set.weight1) {
          setInfo += ` con ${set.weight1} kg`;
        } else if (set.weight2) {
          setInfo += ` con ${set.weight2} kg`;
        } else if (set.weight) {
          setInfo += ` con ${set.weight} kg`;
        }
        return setInfo;
      }).join(', ');
      exerciseDescription += `\nSerie: ${setsInfo}`;
    }

    if (exercise.duration) {
      exerciseDescription += `\nDurata: ${exercise.duration} secondi`;
    }

    if (exercise.timedSets) {
      exerciseDescription += `\nSerie a tempo: ${exercise.timedSets}`;
    }

    const prompt = `
Sei un esperto illustratore di fitness e preparatore atletico. Il tuo compito è creare un'immagine che mostri chiaramente come eseguire correttamente l'esercizio descritto.

ESERCIZIO DA ILLUSTRARE:
${exerciseDescription}

ISTRUZIONI PER L'IMMAGINE:
1. Crea un'immagine che mostri la tecnica corretta dell'esercizio
2. L'immagine deve essere chiara, esplicativa e facile da comprendere
3. Può essere realistica o stilizzata (disegno), l'importante è che sia didattica
4. Mostra la posizione corretta del corpo, le mani, i piedi e la postura
5. Se l'esercizio ha più fasi, mostra la fase più importante o rappresentativa
6. Usa colori vivaci ma professionali
7. L'immagine deve essere adatta per un'app di fitness

STILE:
- Professionale ma accessibile
- Colori vivaci ma non troppo accesi
- Focus sulla chiarezza della tecnica
- Può essere realistica o cartoon, ma sempre didattica

Genera un'immagine in formato PNG che mostri la tecnica corretta per questo esercizio.
`;

    try {
      console.log('GeminiService: Metodo generateExerciseImage non più utilizzato');
      throw new Error("La generazione automatica di immagini è stata disabilitata. Usa il campo 'imageUrl' negli esercizi per aggiungere link di immagini personalizzate.");
    } catch (error) {
      console.error("Errore durante la generazione dell'immagine dell'esercizio:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Si è verificato un errore di rete o di comunicazione.");
    }
  }
}