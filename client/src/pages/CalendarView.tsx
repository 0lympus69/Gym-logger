import { useState } from "react";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";

export default function CalendarView() {
  const [, setLocation] = useLocation();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const workouts = useStore(state => state.workouts);

  // Get dates that have workouts
  const activeDates = Object.keys(workouts).map(d => new Date(d));

  const handleSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate);
      setLocation(`/workout/${format(selectedDate, 'yyyy-MM-dd')}`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-2 tracking-tight">History</h1>
        <p className="text-muted-foreground">Select a date to view or edit.</p>
      </header>

      <Card className="bg-card border-white/10">
        <CardContent className="p-2 flex justify-center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            className="rounded-md"
            modifiers={{
              active: activeDates
            }}
            modifiersStyles={{
              active: {
                fontWeight: 'bold',
                backgroundColor: 'hsl(var(--primary) / 0.15)',
                color: 'hsl(var(--primary))'
              }
            }}
          />
        </CardContent>
      </Card>
      
      <div className="mt-8 space-y-4">
        <h3 className="font-semibold text-lg border-b border-white/10 pb-2">Recent Logs</h3>
        {Object.entries(workouts)
          .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
          .slice(0, 5)
          .map(([d, workout]) => (
            <div 
              key={d} 
              className="flex items-center justify-between p-4 rounded-xl bg-card/40 border border-white/5 cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => setLocation(`/workout/${d}`)}
            >
              <div>
                <div className="font-bold text-white">{format(new Date(d), 'MMM do, yyyy')}</div>
                <div className="text-xs text-muted-foreground">{workout.exercises.length} Exercises</div>
              </div>
              <div className="text-primary font-bold">View</div>
            </div>
          ))}
      </div>
    </div>
  );
}