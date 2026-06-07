'use client';
import { useEffect, useState } from 'react';
import { useIndraStore } from '@/store/indraStore';
import HeaderPanel from './panels/HeaderPanel';
import IncidentPanel from './panels/IncidentPanel';
import CityMap from './panels/CityMap';
import ResourcePanel from './panels/ResourcePanel';
import SystemLogs from './panels/SystemLogs';

export default function Dashboard() {
  const { tick, isGameOver } = useIndraStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || isGameOver) return;
    
    // Run simulation tick every 2 seconds
    const interval = setInterval(() => {
      tick();
    }, 2000);
    
    return () => clearInterval(interval);
  }, [mounted, isGameOver, tick]);

  if (!mounted) return <div className="h-screen bg-background flex items-center justify-center text-primary font-mono animate-pulse">INITIALIZING INDRA OS...</div>;

  return (
    <div className="h-screen w-full bg-background text-foreground flex flex-col font-sans overflow-hidden">
      <HeaderPanel />
      <div className="flex-1 grid grid-cols-12 overflow-hidden bg-background">
        <div className="col-span-3 overflow-hidden border-r border-border flex flex-col">
          <IncidentPanel />
        </div>
        <div className="col-span-6 overflow-hidden relative flex flex-col">
          {isGameOver && (
            <div className="absolute inset-0 z-50 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm">
              <h1 className="text-5xl font-bold text-destructive mb-4 tracking-widest uppercase">System Lockout</h1>
              <p className="text-muted-foreground mb-8 text-xl">Reputation threshold depleted. You have been relieved of command.</p>
              <button 
                onClick={() => useIndraStore.getState().resetGame()} 
                className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-none hover:bg-primary/90 transition-colors"
              >
                REBOOT SIMULATION
              </button>
            </div>
          )}
          <CityMap />
        </div>
        
        <div className="col-span-3 overflow-hidden border-l border-border flex flex-col">
          <ResourcePanel />
        </div>
      </div>
      
      <div className="h-48 shrink-0">
        <SystemLogs />
      </div>
    </div>
  );
}
