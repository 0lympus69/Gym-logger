import { useState } from "react";
import { useStore } from "@/lib/store";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const CATEGORIES = ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio", "Other"];

export default function Exercises() {
  const store = useStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newExercise, setNewExercise] = useState({ name: "", category: "Other" });

  const filteredExercises = store.exercises.filter(ex => 
    ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ex.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    if (newExercise.name.trim()) {
      store.addExercise({
        name: newExercise.name.trim(),
        category: newExercise.category
      });
      setNewExercise({ name: "", category: "Other" });
      setIsAddOpen(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background p-6">
      <header className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2 tracking-tight">Exercises</h1>
          <p className="text-muted-foreground">{store.exercises.length} total exercises</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button size="icon" className="h-12 w-12 rounded-xl shadow-[0_0_15px_-3px_rgba(0,255,255,0.4)]">
              <Plus className="h-6 w-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 text-foreground w-[90%] max-w-[400px] rounded-2xl">
            <DialogHeader>
              <DialogTitle>Create New Exercise</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Exercise Name</label>
                <Input 
                  placeholder="e.g. Incline Bench Press" 
                  value={newExercise.name}
                  onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                  className="bg-background border-white/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Body Part / Category</label>
                <Select 
                  value={newExercise.category} 
                  onValueChange={(val) => setNewExercise({ ...newExercise, category: val })}
                >
                  <SelectTrigger className="bg-background border-white/10">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full h-12 text-lg" onClick={handleAdd}>
                Save Exercise
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </header>

      <div className="mb-4">
        <Input 
          placeholder="Search exercises..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-card border-white/10"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pb-8">
        {filteredExercises.map(ex => (
          <div key={ex.id} className="flex items-center justify-between p-4 rounded-xl bg-card/40 border border-white/5">
            <div>
              <div className="font-bold text-white text-lg">{ex.name}</div>
              <div className="text-xs text-primary font-medium uppercase tracking-wider">{ex.category}</div>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => {
                if (confirm(`Delete ${ex.name}? This doesn't remove it from past workouts.`)) {
                  store.deleteExercise(ex.id);
                }
              }}
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>
        ))}
        {filteredExercises.length === 0 && (
          <div className="text-center py-10 text-muted-foreground">
            No exercises found.
          </div>
        )}
      </div>
    </div>
  );
}