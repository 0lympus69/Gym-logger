import { useStore, WorkoutSet } from "@/lib/store";
import { useParams } from "wouter";
import { format, parseISO } from "date-fns";
import { Plus, Trash2, Check, Copy, GripVertical, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { useEffect, useState } from "react";

export default function WorkoutView() {
  const { date } = useParams<{ date: string }>();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const store = useStore();
  const workout = store.workouts[date] || { id: 'temp', date, exercises: [] };
  const allExercises = store.exercises;
  
  const filteredExercises = allExercises.filter(ex => 
    ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ex.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Initialize workout if it doesn't exist
  useEffect(() => {
    if (!store.workouts[date]) {
      store.getOrCreateWorkout(date);
    }
  }, [date, store]);

  const addExerciseToWorkout = (exerciseId: string) => {
    store.addWorkoutExercise(date, exerciseId);
    setIsDrawerOpen(false);
  };

  const formattedDate = () => {
    try {
      return format(parseISO(date), 'EEEE, MMMM do, yyyy');
    } catch (e) {
      return date;
    }
  };

  return (
    <div className="flex flex-col h-full bg-background animate-in fade-in slide-in-from-bottom-4 duration-300">
      <header className="px-6 py-6 border-b border-white/5 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <h1 className="text-2xl font-bold tracking-tight text-white mb-1">
          {formattedDate()}
        </h1>
        <p className="text-sm text-primary font-medium tracking-wide uppercase">
          {workout.exercises.length} Exercises Logging
        </p>
      </header>

      <div className="p-4 space-y-6 flex-1">
        {workout.exercises.map((workoutExercise, index) => {
          const exerciseDef = allExercises.find(e => e.id === workoutExercise.exerciseId);
          if (!exerciseDef) return null;

          return (
            <Card key={workoutExercise.id} className="bg-card/40 border-white/5 shadow-none overflow-hidden group">
              <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <span className="text-muted-foreground text-sm font-normal w-6">{index + 1}</span>
                  {exerciseDef.name}
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => store.removeWorkoutExercise(date, workoutExercise.id)}
                  data-testid={`remove-exercise-${workoutExercise.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="grid grid-cols-12 gap-2 px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-white/5">
                  <div className="col-span-1 text-center">Set</div>
                  <div className="col-span-3 text-center">KG</div>
                  <div className="col-span-3 text-center">Reps</div>
                  <div className="col-span-2 text-center">RPE</div>
                  <div className="col-span-3 text-center">Done</div>
                </div>

                <div className="flex flex-col divide-y divide-white/5">
                  {workoutExercise.sets.map((set, setIndex) => (
                    <SetRow 
                      key={set.id}
                      date={date}
                      workoutExerciseId={workoutExercise.id}
                      setIndex={setIndex}
                      set={set}
                    />
                  ))}
                </div>

                <div className="p-3">
                  <Button 
                    variant="ghost" 
                    className="w-full text-primary hover:text-primary hover:bg-primary/10 border border-primary/20 h-10"
                    onClick={() => store.addSet(date, workoutExercise.id)}
                    data-testid={`add-set-${workoutExercise.id}`}
                  >
                    <Plus className="h-4 w-4 mr-2" /> Add Set
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}

        <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
          <DrawerTrigger asChild>
            <Button className="w-full h-14 rounded-xl text-lg font-semibold shadow-[0_0_20px_-5px_rgba(0,255,255,0.4)]" data-testid="add-exercise-btn">
              <Plus className="h-5 w-5 mr-2" /> Add Exercise
            </Button>
          </DrawerTrigger>
          <DrawerContent className="h-[85vh] bg-background border-t-white/10">
            <DrawerHeader className="border-b border-white/5 pb-4">
              <DrawerTitle className="text-xl">Select Exercise</DrawerTitle>
              <div className="pt-4">
                <Input 
                  placeholder="Search exercises..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-card border-white/10 text-lg h-12"
                />
              </div>
            </DrawerHeader>
            <div className="overflow-y-auto p-4 space-y-2 pb-safe">
              {filteredExercises.map(ex => (
                <button
                  key={ex.id}
                  onClick={() => addExerciseToWorkout(ex.id)}
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-card border border-white/5 hover:bg-primary/10 hover:border-primary/30 transition-all text-left"
                  data-testid={`select-exercise-${ex.id}`}
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-lg">{ex.name}</span>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">{ex.category}</span>
                  </div>
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </button>
              ))}
              {filteredExercises.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">
                  No exercises found. Go to Exercises tab to create one.
                </div>
              )}
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  );
}

function SetRow({ 
  date, 
  workoutExerciseId, 
  setIndex, 
  set 
}: { 
  date: string, 
  workoutExerciseId: string, 
  setIndex: number, 
  set: WorkoutSet 
}) {
  const store = useStore();
  const [showNote, setShowNote] = useState(false);

  const handleUpdate = (field: keyof WorkoutSet, value: string) => {
    if (field === 'notes') {
      store.updateSet(date, workoutExerciseId, set.id, { [field]: value });
      return;
    }
    const numValue = value === "" ? 0 : parseFloat(value);
    if (!isNaN(numValue)) {
      store.updateSet(date, workoutExerciseId, set.id, { [field]: numValue });
    }
  };

  return (
    <div className="flex flex-col transition-colors">
      <div className={`grid grid-cols-12 gap-2 px-4 py-3 items-center ${set.completed ? 'bg-primary/5' : ''}`}>
        <div className="col-span-1 text-center text-sm font-bold text-muted-foreground">
          {setIndex + 1}
        </div>
        
        <div className="col-span-3">
          <Input 
            type="number" 
            inputMode="decimal"
            value={set.weight || ""} 
            onChange={(e) => handleUpdate('weight', e.target.value)}
            className="h-10 text-center font-bold bg-white/5 border-transparent focus:bg-card focus:border-primary/50"
            placeholder="0"
            data-testid={`input-weight-${set.id}`}
          />
        </div>
        
        <div className="col-span-3">
          <Input 
            type="number" 
            inputMode="numeric"
            value={set.reps || ""} 
            onChange={(e) => handleUpdate('reps', e.target.value)}
            className="h-10 text-center font-bold bg-white/5 border-transparent focus:bg-card focus:border-primary/50"
            placeholder="0"
            data-testid={`input-reps-${set.id}`}
          />
        </div>
        
        <div className="col-span-2 flex items-center gap-1">
          <Input 
            type="number" 
            inputMode="decimal"
            value={set.rpe || ""} 
            onChange={(e) => handleUpdate('rpe', e.target.value)}
            className="h-10 text-center text-sm bg-white/5 border-transparent focus:bg-card focus:border-primary/50"
            placeholder="-"
            data-testid={`input-rpe-${set.id}`}
          />
        </div>
        
        <div className="col-span-3 flex justify-center items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className={`h-10 w-10 ${set.notes ? 'text-primary' : 'text-muted-foreground'}`}
            onClick={() => setShowNote(!showNote)}
          >
            <MessageSquare className="h-4 w-4" />
          </Button>
          <button
            onClick={() => store.toggleSetComplete(date, workoutExerciseId, set.id)}
            className={`h-10 w-12 rounded-lg flex items-center justify-center transition-all ${
              set.completed 
                ? 'bg-primary text-primary-foreground shadow-[0_0_15px_-3px_rgba(0,255,255,0.5)]' 
                : 'bg-white/10 text-muted-foreground hover:bg-white/20'
            }`}
            data-testid={`toggle-set-${set.id}`}
          >
            <Check className="h-5 w-5" />
          </button>
        </div>
      </div>
      
      {(showNote || set.notes) && (
        <div className="px-4 pb-3">
          <Input 
            value={set.notes || ""} 
            onChange={(e) => handleUpdate('notes', e.target.value)}
            className="h-8 text-sm bg-white/5 border-white/5 placeholder:text-muted-foreground/30 italic"
            placeholder="Add a note for this set..."
            data-testid={`input-note-${set.id}`}
          />
        </div>
      )}
    </div>
  );
}