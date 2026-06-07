'use client';
import { useIndraStore, UnitStatus } from '@/store/indraStore';
import { Truck, Shield, Flame, Activity, Users, Check, AlertCircle } from 'lucide-react';
import { useState } from 'react';

const UnitIcon = ({ type, className }: { type: UnitStatus['type']; className?: string }) => {
  switch (type) {
    case 'Police': return <Shield className={className} />;
    case 'Fire': return <Flame className={className} />;
    case 'Ambulance': return <Activity className={className} />;
    case 'Special': return <Users className={className} />;
    default: return <Truck className={className} />;
  }
};

export default function ResourcePanel() {
  const { units, incidents, dispatchUnit } = useIndraStore();
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  
  const activeIncidents = incidents.filter(i => i.status === 'Active');

  return (
    <div className="flex flex-col h-full bg-transparent">
      <div className="p-4 border-b border-border flex flex-col gap-2">
        <h2 className="font-semibold flex items-center gap-2 tracking-wide uppercase text-base text-muted-foreground">
          <Truck className="w-4 h-4" /> Dispatch Command
        </h2>
      </div>

      <div className="p-4 border-b border-border bg-muted/20">
        <label className="text-sm font-semibold uppercase text-muted-foreground mb-2 block">Target Incident</label>
        {activeIncidents.length === 0 ? (
          <div className="text-sm p-2 bg-background border border-border rounded text-muted-foreground font-mono">No active incidents to dispatch to.</div>
        ) : (
          <select 
            className="w-full bg-background border border-border rounded p-2 text-base text-foreground focus:ring-1 focus:ring-primary outline-none"
            value={selectedIncidentId || ''}
            onChange={(e) => setSelectedIncidentId(e.target.value)}
          >
            <option value="" disabled>Select incident...</option>
            {activeIncidents.map(inc => (
              <option key={inc.id} value={inc.id}>
                {inc.id} - {inc.type} (Req: {inc.requiredUnitType})
              </option>
            ))}
          </select>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Group units by type */}
        {(['Police', 'Fire', 'Ambulance', 'Special'] as const).map(type => {
          const typeUnits = units.filter(u => u.type === type);
          const availableCount = typeUnits.filter(u => u.status === 'Available').length;
          
          return (
            <div key={type} className="space-y-2">
              <div className="flex items-center justify-between text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                <div className="flex items-center gap-1.5">
                  <UnitIcon type={type} className="w-3 h-3" />
                  {type} Division
                </div>
                <span>{availableCount} / {typeUnits.length}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                {typeUnits.map(unit => (
                  <button
                    key={unit.id}
                    disabled={unit.status !== 'Available' || !selectedIncidentId}
                    onClick={() => {
                      if (selectedIncidentId) {
                        dispatchUnit(unit.id, selectedIncidentId);
                        setSelectedIncidentId(null);
                      }
                    }}
                    className={`flex items-center gap-2 p-2 rounded border text-left transition-all ${
                      unit.status === 'Available' 
                        ? selectedIncidentId 
                          ? 'border-border bg-card hover:border-primary hover:bg-primary/10 cursor-pointer' 
                          : 'border-border bg-card opacity-80 cursor-not-allowed'
                        : unit.status === 'Dispatched'
                        ? 'border-primary/30 bg-primary/5 cursor-not-allowed'
                        : 'border-orange-500/30 bg-orange-500/5 cursor-not-allowed'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full ${unit.status === 'Available' ? 'bg-green-500' : unit.status === 'Dispatched' ? 'bg-primary animate-pulse' : 'bg-orange-500'}`} />
                    <div className="flex-1">
                      <div className="text-sm font-bold font-mono">{unit.id}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        {unit.status === 'Available' ? 'Standby' : unit.status === 'Dispatched' ? `On Scene` : `${unit.timeUntilAvailable}m ETA`}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}
