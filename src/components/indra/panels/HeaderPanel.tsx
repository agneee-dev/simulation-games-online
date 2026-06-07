'use client';
import { useIndraStore } from '@/store/indraStore';
import { AlertTriangle, Clock, ShieldAlert, BadgeDollarSign, Save, RotateCcw } from 'lucide-react';

export default function HeaderPanel() {
  const { timeOfDay, shift, reputation, budget, resetGame } = useIndraStore();
  
  const formatTime = (minutes: number) => {
    const h = Math.floor(minutes / 60) % 24;
    const m = minutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center justify-between p-4 bg-card border-b border-border">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-primary font-bold text-2xl tracking-widest uppercase">
          <ShieldAlert className="w-6 h-6" />
          INDRA OS
        </div>
        <div className="px-3 py-1 bg-secondary rounded text-sm font-mono">
          SHIFT {shift}
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-muted-foreground font-mono">
          <Clock className="w-4 h-4" />
          <span className="text-foreground text-xl">{formatTime(timeOfDay)}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <BadgeDollarSign className="w-4 h-4 text-green-500" />
          <span className="font-mono text-green-400 text-lg">${budget.toLocaleString()}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-orange-500" />
          <span className="text-base text-muted-foreground">Reputation</span>
          <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
            <div 
              className={`h-full ${reputation > 50 ? 'bg-primary' : reputation > 20 ? 'bg-orange-500' : 'bg-destructive'}`} 
              style={{ width: `${reputation}%` }} 
            />
          </div>
          <span className="font-mono text-base w-8">{reputation}%</span>
        </div>
        
        <div className="flex gap-2">
          {/* Note: Zustand persist automatically saves, so a formal "Save" button is just for user feel or we can omit. */}
          <button onClick={resetGame} className="p-2 bg-destructive/20 hover:bg-destructive/40 text-destructive rounded transition-colors" title="Reset Simulation">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
