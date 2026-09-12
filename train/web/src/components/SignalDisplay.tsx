import React from 'react';

export default function SignalDisplay({ aspect = 'green', distance = '4.2 km' }: { aspect?: 'green' | 'yellow' | 'double-yellow' | 'red', distance?: string }) {
  return (
    <div className="bg-black border border-slate-800 rounded-sm p-3 flex flex-col justify-between transition-colors row-span-2 relative overflow-hidden">
      <div className="flex justify-between items-start relative z-10">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Next Signal</span>
        <span className="text-xs text-slate-500 font-mono">{distance}</span>
      </div>
      
      {/* Simple Signal Display */}
      <div className="flex-1 flex flex-col items-center justify-center mt-2 relative z-10">
        <div className="relative">
          {/* Feather / Route Indicator (Rotated -45deg around bottom light) */}
          <div 
            className="absolute bottom-10 left-0 bg-slate-950 border border-slate-800 p-3 rounded-l-sm rounded-r-4xl flex flex-col gap-3 -z-10"
            style={{ transform: 'rotate(-45deg)', transformOrigin: '50% 81.25%' }}
          >
            {/* White Feather Lights */}
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={`feather-${i}`} className={`w-8 h-8 rounded-full border-2 border-slate-900 transition-all duration-300 ${aspect === 'double-yellow' ? 'bg-white' : 'bg-slate-800 opacity-30'}`} />
            ))}
          </div>

          {/* Main Signal */}
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl flex flex-col gap-3">
            {[
              { id: 'red', active: aspect === 'red', color: 'bg-red-500', bg: "bg-red-950", border: "border-red-500" },
              { id: 'yellow', active: aspect === 'yellow' || aspect === 'double-yellow', color: 'bg-yellow-500', bg: "bg-yellow-950", border: "border-yellow-500" },
              { id: 'green', active: aspect === 'green', color: 'bg-green-500', bg: "bg-green-950", border: "border-green-500" }
            ].map(light => (
              <div key={light.id} className={`w-18 h-18 rounded-full border-2 transition-all duration-300 ${light.border} ${light.active ? light.color : `${light.bg} opacity-40`}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2 text-center relative z-10">
        <span className={`text-base font-bold tracking-widest uppercase ${
          aspect === 'green' ? 'text-green-400' : 
          aspect === 'red' ? 'text-red-400' : 
          'text-yellow-400'
        }`}>
          {aspect === 'green' ? 'PROCEED' : aspect === 'red' ? 'DANGER' : 'CAUTION'}
        </span>
      </div>
      
      {/* Background glow */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 blur-3xl opacity-10 rounded-full ${
        aspect === 'green' ? 'bg-green-500' : 
        aspect === 'red' ? 'bg-red-500' : 
        'bg-yellow-500'
      }`} />
    </div>
  );
}
