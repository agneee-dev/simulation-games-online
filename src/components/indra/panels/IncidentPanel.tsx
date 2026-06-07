'use client';
import { useIndraStore, Incident } from '@/store/indraStore';
import { AlertCircle, Flame, HeartPulse, Shield, Zap, CheckCircle2, Clock } from 'lucide-react';
import { useState } from 'react';

const IncidentIcon = ({ type, className }: { type: Incident['type']; className?: string }) => {
  switch (type) {
    case 'Fire': return <Flame className={className} />;
    case 'Medical': return <HeartPulse className={className} />;
    case 'Crime': return <Shield className={className} />;
    case 'Infrastructure': return <Zap className={className} />;
    default: return <AlertCircle className={className} />;
  }
};

const SeverityIndicator = ({ severity }: { severity: number }) => {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((level) => (
        <div 
          key={level} 
          className={`w-1.5 h-3 rounded-sm ${level <= severity ? (severity >= 4 ? 'bg-destructive' : severity >= 3 ? 'bg-orange-500' : 'bg-primary') : 'bg-muted'}`}
        />
      ))}
    </div>
  );
};

export default function IncidentPanel() {
  const { incidents } = useIndraStore();
  const [filter, setFilter] = useState<'All' | 'Active' | 'Resolved'>('Active');
  
  const filteredIncidents = incidents.filter(i => {
    if (filter === 'All') return true;
    if (filter === 'Active') return i.status === 'Active' || i.status === 'Responding';
    if (filter === 'Resolved') return i.status === 'Resolved' || i.status === 'Failed';
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-transparent">
      <div className="p-4 border-b border-border flex flex-col gap-3">
        <h2 className="font-semibold flex items-center gap-2 tracking-wide uppercase text-base text-muted-foreground">
          <AlertCircle className="w-4 h-4" /> Incident Feed
        </h2>
        <div className="flex gap-2">
          {['Active', 'All', 'Resolved'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`text-sm px-2 py-1 rounded transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {filteredIncidents.length === 0 ? (
          <div className="text-center text-muted-foreground text-base py-8 font-mono">No incidents in this category.</div>
        ) : (
          filteredIncidents.map((incident) => (
            <div 
              key={incident.id} 
              className={`p-3 rounded-lg border flex flex-col gap-2 transition-all ${
                incident.status === 'Active' ? 'border-border bg-card hover:border-primary/50' : 
                incident.status === 'Responding' ? 'border-primary/50 bg-primary/5' :
                incident.status === 'Failed' ? 'border-destructive/50 bg-destructive/5 opacity-70' :
                'border-green-500/50 bg-green-500/5 opacity-70'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-md ${incident.status === 'Failed' ? 'bg-destructive/20 text-destructive' : incident.status === 'Resolved' ? 'bg-green-500/20 text-green-500' : 'bg-primary/20 text-primary'}`}>
                    <IncidentIcon type={incident.type} className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-mono text-sm text-muted-foreground">{incident.id}</div>
                    <div className="font-semibold text-base">{incident.type} Emergency</div>
                  </div>
                </div>
                {incident.status === 'Active' && <SeverityIndicator severity={incident.severity} />}
                {incident.status === 'Resolved' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
              </div>
              
              <div className="text-base text-muted-foreground grid grid-cols-2 gap-y-1 mt-1">
                <div className="col-span-2 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-secondary"></span>
                  {incident.district}
                </div>
                
                {incident.status === 'Active' && (
                  <>
                    <div className="flex items-center gap-1 text-sm mt-2">
                      <Clock className="w-3 h-3" /> 
                      Escalating in: <span className="font-mono text-orange-400">{incident.escalationTimer}m</span>
                    </div>
                    <div className="flex items-center justify-end gap-1 text-sm mt-2 text-primary font-mono">
                      Req: {incident.requiredUnitType}
                    </div>
                  </>
                )}
                
                {incident.status === 'Responding' && (
                  <div className="col-span-2 flex items-center justify-between text-sm mt-2 p-1.5 bg-background rounded border border-border">
                    <span className="text-primary flex items-center gap-1">
                      <Clock className="w-3 h-3 animate-pulse" /> Responding ({incident.assignedUnitId})
                    </span>
                    <span className="font-mono">{incident.resolutionTimer}m left</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
