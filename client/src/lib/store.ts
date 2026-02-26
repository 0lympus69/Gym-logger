import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import { format } from 'date-fns';

export type Exercise = {
  id: string;
  name: string;
  category: string;
};

export type WorkoutSet = {
  id: string;
  weight: number;
  reps: number;
  rpe?: number;
  notes?: string;
  completed: boolean;
};

export type WorkoutExercise = {
  id: string;
  exerciseId: string;
  sets: WorkoutSet[];
};

export type Workout = {
  id: string;
  date: string; // YYYY-MM-DD
  exercises: WorkoutExercise[];
  notes?: string;
};

interface AppState {
  exercises: Exercise[];
  workouts: Record<string, Workout>; // Keyed by YYYY-MM-DD
  
  // Exercise actions
  addExercise: (exercise: Omit<Exercise, 'id'>) => void;
  deleteExercise: (id: string) => void;
  
  // Workout actions
  getOrCreateWorkout: (date: string) => Workout;
  addWorkoutExercise: (date: string, exerciseId: string) => void;
  removeWorkoutExercise: (date: string, workoutExerciseId: string) => void;
  updateNotes: (date: string, notes: string) => void;
  
  // Set actions
  addSet: (date: string, workoutExerciseId: string) => void;
  updateSet: (date: string, workoutExerciseId: string, setId: string, updates: Partial<WorkoutSet>) => void;
  removeSet: (date: string, workoutExerciseId: string, setId: string) => void;
  toggleSetComplete: (date: string, workoutExerciseId: string, setId: string) => void;
}

const DEFAULT_EXERCISES: Exercise[] = [
  { id: nanoid(), name: 'Bench Press (Barbell)', category: 'Chest' },
  { id: nanoid(), name: 'Squat (Barbell)', category: 'Legs' },
  { id: nanoid(), name: 'Deadlift (Barbell)', category: 'Legs' },
  { id: nanoid(), name: 'Overhead Press (Barbell)', category: 'Back' },
  { id: nanoid(), name: 'Pull Up', category: 'Back' },
  { id: nanoid(), name: 'Dumbbell Row', category: 'Back' },
  { id: nanoid(), name: 'Bicep Curl (Dumbbell)', category: 'Arms' },
  { id: nanoid(), name: 'Tricep Extension (Cable)', category: 'Arms' },
  { id: nanoid(), name: 'Lateral Raise (Dumbbell)', category: 'Shoulders' }
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      exercises: DEFAULT_EXERCISES,
      workouts: {},

      addExercise: (exercise) => set((state) => ({
        exercises: [...state.exercises, { ...exercise, id: nanoid() }]
      })),

      deleteExercise: (id) => set((state) => ({
        exercises: state.exercises.filter((e) => e.id !== id)
      })),

      getOrCreateWorkout: (date) => {
        const state = get();
        if (state.workouts[date]) return state.workouts[date];
        
        const newWorkout: Workout = {
          id: nanoid(),
          date,
          exercises: []
        };
        
        // This is safe because we just want to create it initially if it doesn't exist
        set((state) => ({
          workouts: { ...state.workouts, [date]: newWorkout }
        }));
        
        return newWorkout;
      },

      addWorkoutExercise: (date, exerciseId) => {
        get().getOrCreateWorkout(date); // Ensure it exists
        set((state) => {
          const workout = state.workouts[date];
          return {
            workouts: {
              ...state.workouts,
              [date]: {
                ...workout,
                exercises: [
                  ...workout.exercises,
                  { id: nanoid(), exerciseId, sets: [{ id: nanoid(), weight: 0, reps: 0, completed: false }] }
                ]
              }
            }
          };
        });
      },

      removeWorkoutExercise: (date, workoutExerciseId) => set((state) => {
        const workout = state.workouts[date];
        if (!workout) return state;
        return {
          workouts: {
            ...state.workouts,
            [date]: {
              ...workout,
              exercises: workout.exercises.filter(e => e.id !== workoutExerciseId)
            }
          }
        };
      }),

      updateNotes: (date, notes) => {
        get().getOrCreateWorkout(date);
        set((state) => ({
          workouts: {
            ...state.workouts,
            [date]: { ...state.workouts[date], notes }
          }
        }));
      },

      addSet: (date, workoutExerciseId) => set((state) => {
        const workout = state.workouts[date];
        if (!workout) return state;
        
        return {
          workouts: {
            ...state.workouts,
            [date]: {
              ...workout,
              exercises: workout.exercises.map(ex => {
                if (ex.id !== workoutExerciseId) return ex;
                // Copy previous set values if possible
                const lastSet = ex.sets[ex.sets.length - 1];
                const newSet: WorkoutSet = {
                  id: nanoid(),
                  weight: lastSet ? lastSet.weight : 0,
                  reps: lastSet ? lastSet.reps : 0,
                  rpe: lastSet ? lastSet.rpe : undefined,
                  notes: lastSet ? lastSet.notes : undefined,
                  completed: false
                };
                return { ...ex, sets: [...ex.sets, newSet] };
              })
            }
          }
        };
      }),

      updateSet: (date, workoutExerciseId, setId, updates) => set((state) => {
        const workout = state.workouts[date];
        if (!workout) return state;

        return {
          workouts: {
            ...state.workouts,
            [date]: {
              ...workout,
              exercises: workout.exercises.map(ex => {
                if (ex.id !== workoutExerciseId) return ex;
                return {
                  ...ex,
                  sets: ex.sets.map(s => s.id === setId ? { ...s, ...updates } : s)
                };
              })
            }
          }
        };
      }),

      removeSet: (date, workoutExerciseId, setId) => set((state) => {
        const workout = state.workouts[date];
        if (!workout) return state;

        return {
          workouts: {
            ...state.workouts,
            [date]: {
              ...workout,
              exercises: workout.exercises.map(ex => {
                if (ex.id !== workoutExerciseId) return ex;
                return { ...ex, sets: ex.sets.filter(s => s.id !== setId) };
              })
            }
          }
        };
      }),

      toggleSetComplete: (date, workoutExerciseId, setId) => set((state) => {
        const workout = state.workouts[date];
        if (!workout) return state;

        return {
          workouts: {
            ...state.workouts,
            [date]: {
              ...workout,
              exercises: workout.exercises.map(ex => {
                if (ex.id !== workoutExerciseId) return ex;
                return {
                  ...ex,
                  sets: ex.sets.map(s => s.id === setId ? { ...s, completed: !s.completed } : s)
                };
              })
            }
          }
        };
      }),

    }),
    {
      name: 'liftlog-storage',
    }
  )
);
