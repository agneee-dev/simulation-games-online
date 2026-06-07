'use client';
import { useIndraStore } from '@/store/indraStore';
import { Map } from 'lucide-react';
import { useMemo } from 'react';

// Coordinates for the 5 districts on a rough 100x100 grid representation
const DISTRICT_MAP: Record<string, { x: number, y: number, color: string, w: number, h: number }> = {
  'Downtown': { x: 40, y: 40, w: 20, h: 20, color: 'rgba(56, 189, 248, 0.1)' },
  'Northside': { x: 30, y: 10, w: 40, h: 25, color: 'rgba(129, 140, 248, 0.1)' },
  'West End': { x: 10, y: 35, w: 25, h: 40, color: 'rgba(52, 211, 153, 0.1)' },
  'Industrial Park': { x: 65, y: 40, w: 25, h: 50, color: 'rgba(251, 146, 60, 0.1)' },
  'Suburbs': { x: 25, y: 65, w: 35, h: 25, color: 'rgba(167, 139, 250, 0.1)' },
};

export default function CityMap() {
  const { incidents } = useIndraStore();

  // Create stable random offsets for incidents so they don't all stack in the exact center of a district
  const incidentMarkers = useMemo(() => {
    return incidents.filter(i => i.status === 'Active' || i.status === 'Responding').map(inc => {
      const dist = DISTRICT_MAP[inc.district];
      if (!dist) return null;
      
      // Use ID hash for stable position offset
      const hash = inc.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
      const offsetX = (hash % 100) / 100 * dist.w;
      const offsetY = ((hash * 7) % 100) / 100 * dist.h;
      
      return {
        ...inc,
        x: dist.x + offsetX,
        y: dist.y + offsetY
      };
    }).filter(Boolean) as (typeof incidents[0] & { x: number, y: number })[];
  }, [incidents]);

  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="absolute top-4 left-4 z-10 bg-background/80 backdrop-blur border border-border px-3 py-1.5 rounded-md flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
        <Map className="w-4 h-4" />
        Sector Grid Alpha
      </div>
      
      <div className="flex-1 relative overflow-hidden">
        {/* Radar scanline effect */}
        <div className="absolute inset-0 pointer-events-none border-[1px] border-primary/20 rounded-full w-[200%] h-[200%] -top-[50%] -left-[50%] opacity-20" />
        <div className="absolute inset-0 pointer-events-none border-[1px] border-primary/20 rounded-full w-[150%] h-[150%] -top-[25%] -left-[25%] opacity-20" />
        <div className="absolute inset-0 pointer-events-none border-[1px] border-primary/20 rounded-full w-[100%] h-[100%] opacity-20" />
        
        {/* SVG Map Canvas */}
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
          {/* Grid lines */}
          <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5"/>
          </pattern>
          <rect width="100" height="100" fill="url(#grid)" />
          
          {/* Districts */}
          {Object.entries(DISTRICT_MAP).map(([name, data]) => (
            <g key={name}>
              <rect 
                x={data.x} y={data.y} width={data.w} height={data.h} 
                fill={data.color} stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" rx="2"
              />
              <text 
                x={data.x + data.w/2} y={data.y + data.h/2} 
                fill="rgba(255,255,255,0.3)" fontSize="4" textAnchor="middle" dominantBaseline="middle"
                className="font-mono uppercase tracking-widest pointer-events-none select-none"
              >
                {name}
              </text>
            </g>
          ))}
          
          {/* Incident Markers */}
          {incidentMarkers.map(marker => (
            <g key={marker.id} className="transition-all duration-1000 ease-in-out">
              {marker.status === 'Active' && (
                <circle cx={marker.x} cy={marker.y} r={marker.severity * 0.8} fill="none" stroke={marker.severity >= 4 ? '#ef4444' : marker.severity >= 3 ? '#f97316' : '#38bdf8'} strokeWidth="0.5" className="animate-ping opacity-75" />
              )}
              <circle 
                cx={marker.x} cy={marker.y} r="1.5" 
                fill={marker.status === 'Responding' ? '#38bdf8' : marker.severity >= 4 ? '#ef4444' : marker.severity >= 3 ? '#f97316' : '#38bdf8'} 
              />
              {marker.status === 'Responding' && (
                 <path d={`M ${marker.x} ${marker.y} l 2 -2 l 2 0`} stroke="#38bdf8" fill="none" strokeWidth="0.3" opacity="0.7"/>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
