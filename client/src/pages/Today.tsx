import { useLocation } from "wouter";
import { format } from "date-fns";
import { useEffect } from "react";

export default function Today() {
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    setLocation(`/workout/${today}`, { replace: true });
  }, [setLocation]);

  return (
    <div className="flex h-full items-center justify-center text-muted-foreground animate-pulse">
      Loading...
    </div>
  );
}