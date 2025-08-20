# Modifiche per Supportare Pesi Multipli

## Panoramica
Sono state implementate modifiche per supportare due campi peso per ogni set di esercizi:
- **Peso 1**: Per quando sei scarico o per persona 1
- **Peso 2**: Per quando sei in forma o per persona 2

## Modifiche Principali

### 1. Aggiornamento del Tipo SetDetail (`types.ts`)
```typescript
export interface SetDetail {
  id: string;
  reps?: number;
  weight?: number; // @deprecated - mantenuto per compatibilità
  weight1?: number; // Peso 1 (es. quando sei scarico o per persona 1)
  weight2?: number; // Peso 2 (es. quando sei in forma o per persona 2)
}
```

### 2. Componenti UI Aggiornati

#### ExerciseSetRow.tsx
- Aggiunto campo "Peso 1" e "Peso 2" invece del singolo campo "Peso"
- Mantenuta compatibilità con il campo `weight` esistente

#### LoggedExerciseSetRow (LogWorkoutForm.tsx)
- Stessi aggiornamenti per la registrazione degli allenamenti

### 3. Visualizzazione Aggiornata

#### Componenti di Visualizzazione
- `ViewTemplateDetail.tsx`
- `ViewLoggedWorkout.tsx`
- `StatsView.tsx`
- `ExerciseHistoryModal.tsx`

**Logica di Visualizzazione:**
- Se entrambi i pesi sono presenti: mostra "Peso1-Peso2 kg/lb"
- Se solo Peso 1: mostra "Peso1 kg/lb"
- Se solo Peso 2: mostra "Peso2 kg/lb"
- Se solo il vecchio peso: mostra "Peso kg/lb" (compatibilità)

### 4. Migrazione Automatica dei Dati

#### Funzione di Migrazione (`App.tsx`)
```typescript
const migrateWeightData = (data: any): any => {
  // Migra automaticamente weight -> weight1 se weight1 non esiste
  weight1: sd.weight1 !== undefined ? sd.weight1 : (sd.weight !== undefined ? sd.weight : undefined),
  weight2: sd.weight2 !== undefined ? sd.weight2 : undefined
}
```

#### Punti di Applicazione
- Caricamento dati da localStorage
- Importazione file JSON
- Duplicazione template
- Caricamento ultima performance
- Conversione formato vecchio -> nuovo

### 5. Statistiche Aggiornate

#### Calcolo Peso Totale (`StatsView.tsx`)
```typescript
const weight = typeof set.weight1 === 'number' ? set.weight1 : 
              typeof set.weight2 === 'number' ? set.weight2 : 
              typeof set.weight === 'number' ? set.weight : 0;
```

### 6. Validazione Aggiornata

#### WorkoutTemplateForm.tsx e LogWorkoutForm.tsx
- Validazione include ora `weight1` e `weight2`
- Filtro per set validi aggiornato

## Compatibilità

### Dati Esistenti
- I dati esistenti con solo il campo `weight` vengono automaticamente migrati
- Il campo `weight` viene copiato in `weight1` durante la migrazione
- Nessuna perdita di dati

### Esportazione/Importazione
- I file JSON esportati includono i nuovi campi
- L'importazione gestisce automaticamente la migrazione

## Vantaggi

1. **Flessibilità**: Possibilità di registrare due pesi diversi per lo stesso esercizio
2. **Condivisione**: Ideale per allenamenti in coppia
3. **Progressi**: Tracciamento di performance diverse (scarico vs in forma)
4. **Compatibilità**: Nessuna interruzione per dati esistenti

## Utilizzo

### Creazione Template
1. Inserisci il nome dell'esercizio
2. Per ogni set, inserisci:
   - Numero di ripetizioni
   - Peso 1 (es. quando sei scarico)
   - Peso 2 (es. quando sei in forma)

### Registrazione Allenamento
1. Seleziona il template o crea un nuovo allenamento
2. Inserisci i pesi effettivamente utilizzati nei campi Peso 1 e Peso 2
3. Salva l'allenamento

### Visualizzazione
- I pesi vengono mostrati nel formato appropriato in base ai dati disponibili
- Le statistiche calcolano il peso totale usando la logica di priorità (weight1 > weight2 > weight)
