import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type IncidentType = 'Medical' | 'Fire' | 'Crime' | 'Infrastructure';
export type UnitType = 'Police' | 'Fire' | 'Ambulance' | 'Special';
export type IncidentStatus = 'Active' | 'Responding' | 'Resolved' | 'Failed';

export interface Incident {
  id: string;
  type: IncidentType;
  severity: number;
  district: string;
  requiredUnitType: UnitType; // Simplified to 1 primary unit type for MVP
  assignedUnitId?: string;
  timeElapsed: number;
  escalationTimer: number;
  resolutionTimer: number;
  status: IncidentStatus;
}

export interface UnitStatus {
  id: string;
  type: UnitType;
  status: 'Available' | 'Dispatched' | 'Returning';
  assignedIncidentId?: string;
  timeUntilAvailable: number;
}

export interface LogEntry {
  id: string;
  time: string;
  message: string;
  type: 'Info' | 'Warning' | 'Error' | 'Success';
}

interface IndraState {
  shift: number;
  timeOfDay: number; // Minutes from midnight
  reputation: number;
  budget: number;
  incidents: Incident[];
  units: UnitStatus[];
  logs: LogEntry[];
  isGameOver: boolean;

  tick: () => void;
  dispatchUnit: (unitId: string, incidentId: string) => void;
  addLog: (message: string, type: LogEntry['type']) => void;
  resetGame: () => void;
}

const formatTime = (minutes: number) => {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const DISTRICTS = ['Downtown', 'Northside', 'West End', 'Industrial Park', 'Suburbs'];

const generateIncident = (timeOfDay: number): Incident | null => {
  if (Math.random() > 0.15) return null; // 15% chance per tick to generate an incident

  const types: { type: IncidentType; unit: UnitType }[] = [
    { type: 'Medical', unit: 'Ambulance' },
    { type: 'Fire', unit: 'Fire' },
    { type: 'Crime', unit: 'Police' },
    { type: 'Infrastructure', unit: 'Special' },
  ];
  
  const selectedType = types[Math.floor(Math.random() * types.length)];
  const severity = Math.floor(Math.random() * 3) + 1; // 1 to 3 initially
  
  return {
    id: `INC-${Math.floor(Math.random() * 10000)}`,
    type: selectedType.type,
    severity,
    district: DISTRICTS[Math.floor(Math.random() * DISTRICTS.length)],
    requiredUnitType: selectedType.unit,
    timeElapsed: 0,
    escalationTimer: 10 + Math.random() * 20, // 10-30 in-game minutes to escalate
    resolutionTimer: 15 + severity * 10, // Time to resolve
    status: 'Active',
  };
};

const INITIAL_UNITS: UnitStatus[] = [
  ...Array(5).fill(0).map((_, i) => ({ id: `P-${i + 1}`, type: 'Police' as UnitType, status: 'Available' as const, timeUntilAvailable: 0 })),
  ...Array(3).fill(0).map((_, i) => ({ id: `F-${i + 1}`, type: 'Fire' as UnitType, status: 'Available' as const, timeUntilAvailable: 0 })),
  ...Array(4).fill(0).map((_, i) => ({ id: `A-${i + 1}`, type: 'Ambulance' as UnitType, status: 'Available' as const, timeUntilAvailable: 0 })),
  ...Array(1).fill(0).map((_, i) => ({ id: `S-${i + 1}`, type: 'Special' as UnitType, status: 'Available' as const, timeUntilAvailable: 0 })),
];

const initialState: Omit<IndraState, 'tick' | 'dispatchUnit' | 'addLog' | 'resetGame'> = {
  shift: 1,
  timeOfDay: 8 * 60, // Start at 08:00
  reputation: 100,
  budget: 50000,
  incidents: [],
  units: INITIAL_UNITS,
  logs: [{ id: 'INITIAL', time: '08:00', message: 'Shift started. System INDRA online.', type: 'Info' }],
  isGameOver: false as boolean,
};

export const useIndraStore = create<IndraState>()(
  persist(
    (set, get) => ({
      ...initialState,

      addLog: (message, type) => {
        set((state) => ({
          logs: [{ id: Math.random().toString(), time: formatTime(state.timeOfDay), message, type }, ...state.logs].slice(0, 50),
        }));
      },

      dispatchUnit: (unitId, incidentId) => {
        set((state) => {
          const unit = state.units.find((u) => u.id === unitId);
          const incident = state.incidents.find((i) => i.id === incidentId);

          if (!unit || !incident || unit.status !== 'Available' || incident.status !== 'Active') return state;

          if (unit.type !== incident.requiredUnitType && unit.type !== 'Special') {
             // Wrong unit dispatched, slight rep penalty, but it still goes. Actually let's just allow it with penalty
             state.reputation -= 5;
          }

          const updatedUnits = state.units.map((u) => (u.id === unitId ? { ...u, status: 'Dispatched' as const, assignedIncidentId: incidentId } : u));
          const updatedIncidents = state.incidents.map((i) => (i.id === incidentId ? { ...i, status: 'Responding' as const, assignedUnitId: unitId } : i));

          return {
            units: updatedUnits,
            incidents: updatedIncidents,
            logs: [{ id: Math.random().toString(), time: formatTime(state.timeOfDay), message: `Unit ${unitId} dispatched to ${incidentId}.`, type: 'Info' as const }, ...state.logs].slice(0, 50)
          };
        });
      },

      tick: () => {
        set((state) => {
          if (state.isGameOver) return state;

          let { timeOfDay, reputation, incidents, units, logs, shift } = state;
          let isGameOver: boolean = state.isGameOver;

          timeOfDay += 1; // Advance 1 in-game minute per tick
          
          if (timeOfDay >= 24 * 60) {
            timeOfDay = 0;
            shift += 1;
            logs = [{ id: Math.random().toString(), time: formatTime(timeOfDay), message: `Shift ${shift} started.`, type: 'Info' }, ...logs];
          }

          let newReputation = reputation;
          const newLogs = [...logs];
          
          // Process incidents
          const updatedIncidents = incidents.map(inc => {
            const updated = { ...inc, timeElapsed: inc.timeElapsed + 1 };
            
            if (updated.status === 'Active') {
              updated.escalationTimer -= 1;
              if (updated.escalationTimer <= 0) {
                updated.severity += 1;
                updated.escalationTimer = 15; // reset escalation timer
                newReputation -= 2; // Penalty for escalation
                newLogs.unshift({ id: Math.random().toString(), time: formatTime(timeOfDay), message: `Incident ${inc.id} escalated to severity ${updated.severity}!`, type: 'Warning' });
                
                if (updated.severity >= 6) {
                  updated.status = 'Failed' as const;
                  newReputation -= 15;
                  newLogs.unshift({ id: Math.random().toString(), time: formatTime(timeOfDay), message: `Incident ${inc.id} FAILED. Heavy reputation loss.`, type: 'Error' });
                }
              }
            } else if (updated.status === 'Responding') {
              updated.resolutionTimer -= 1;
              if (updated.resolutionTimer <= 0) {
                updated.status = 'Resolved' as const;
                newReputation = Math.min(100, newReputation + 5);
                newLogs.unshift({ id: Math.random().toString(), time: formatTime(timeOfDay), message: `Incident ${inc.id} successfully resolved.`, type: 'Success' });
              }
            }
            return updated;
          });

          // Process units
          const updatedUnits = units.map(u => {
            if (u.status === 'Dispatched') {
              // Check if their assigned incident is resolved or failed
              const assignedIncident = updatedIncidents.find(i => i.id === u.assignedIncidentId);
              if (assignedIncident && (assignedIncident.status === 'Resolved' || assignedIncident.status === 'Failed')) {
                return { ...u, status: 'Returning' as const, assignedIncidentId: undefined, timeUntilAvailable: 10 }; // Takes 10 mins to return
              }
            } else if (u.status === 'Returning') {
              if (u.timeUntilAvailable > 0) {
                return { ...u, timeUntilAvailable: u.timeUntilAvailable - 1 };
              } else {
                newLogs.unshift({ id: Math.random().toString(), time: formatTime(timeOfDay), message: `Unit ${u.id} is back available.`, type: 'Info' });
                return { ...u, status: 'Available' as const, timeUntilAvailable: 0 };
              }
            }
            return u;
          });

          // Clean up old resolved/failed incidents after they've been around for a while
          const activeIncidents = updatedIncidents.filter(i => 
            (i.status === 'Active' || i.status === 'Responding') || 
            (i.status === 'Resolved' && i.timeElapsed < 200) ||
            (i.status === 'Failed' && i.timeElapsed < 200)
          );

          // Generate new incident
          const newIncident = generateIncident(timeOfDay);
          if (newIncident) {
            activeIncidents.push(newIncident);
            newLogs.unshift({ id: Math.random().toString(), time: formatTime(timeOfDay), message: `New emergency reported in ${newIncident.district}.`, type: 'Warning' });
          }

          if (newReputation <= 0) {
            isGameOver = true;
            newReputation = 0;
            newLogs.unshift({ id: Math.random().toString(), time: formatTime(timeOfDay), message: `CRITICAL FAILURE. Reputation reached zero. You have been relieved of command.`, type: 'Error' });
          }

          return {
            timeOfDay,
            shift,
            reputation: newReputation,
            incidents: activeIncidents,
            units: updatedUnits,
            logs: newLogs.slice(0, 50),
            isGameOver,
          };
        });
      },
      
      resetGame: () => set(initialState),
    }),
    {
      name: 'indra-storage',
    }
  )
);
