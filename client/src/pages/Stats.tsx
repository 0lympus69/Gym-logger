import { useStore } from "@/lib/store";
import { format, subDays, isAfter } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, Activity, CalendarDays } from "lucide-react";

export default function Stats() {
  const store = useStore();
  const workouts = Object.values(store.workouts);
  
  // Calculate some basic stats
  const totalWorkouts = workouts.length;
  
  // Total sets completed
  const totalSets = workouts.reduce((acc, workout) => {
    return acc + workout.exercises.reduce((exAcc, ex) => {
      return exAcc + ex.sets.filter(s => s.completed).length;
    }, 0);
  }, 0);

  // Total volume (Weight * Reps) for completed sets
  const totalVolume = workouts.reduce((acc, workout) => {
    return acc + workout.exercises.reduce((exAcc, ex) => {
      return exAcc + ex.sets.filter(s => s.completed).reduce((setAcc, set) => setAcc + (set.weight * set.reps), 0);
    }, 0);
  }, 0);

  // Workouts in last 30 days
  const thirtyDaysAgo = subDays(new Date(), 30);
  const recentWorkouts = workouts.filter(w => {
    try {
      return isAfter(new Date(w.date), thirtyDaysAgo);
    } catch {
      return false;
    }
  }).length;

  return (
    <div className="flex flex-col h-full bg-background p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-2 tracking-tight">Overview</h1>
        <p className="text-muted-foreground">Your lifting summary.</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          title="Total Workouts" 
          value={totalWorkouts.toString()} 
          icon={<CalendarDays className="h-5 w-5 text-primary" />} 
        />
        <StatCard 
          title="30-Day Activity" 
          value={recentWorkouts.toString()} 
          subtitle="Workouts"
          icon={<Activity className="h-5 w-5 text-primary" />} 
        />
        <StatCard 
          title="Total Sets" 
          value={totalSets.toString()} 
          icon={<Dumbbell className="h-5 w-5 text-primary" />} 
        />
        <StatCard 
          title="Volume Lifted" 
          value={`${(totalVolume / 1000).toFixed(1)}k`} 
          subtitle="LBS"
          icon={<Activity className="h-5 w-5 text-primary" />} 
        />
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-bold mb-4 font-display">Recent Intensity</h3>
        <Card className="bg-card border-white/5 shadow-none p-6 flex flex-col items-center justify-center min-h-[200px] border-dashed">
          <p className="text-muted-foreground text-center">Charts module ready to be integrated with Recharts based on more data.</p>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon }: { title: string, value: string, subtitle?: string, icon: React.ReactNode }) {
  return (
    <Card className="bg-card/60 border-white/5 overflow-hidden">
      <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="text-3xl font-bold font-display tracking-tighter text-white">
          {value}
          {subtitle && <span className="text-sm text-muted-foreground ml-1 font-sans font-normal tracking-normal">{subtitle}</span>}
        </div>
      </CardContent>
    </Card>
  );
}