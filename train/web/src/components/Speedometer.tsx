import React from 'react';

export default function Speedometer({ speed, maxSpeed = 160 }: { speed: number; maxSpeed?: number }) {
  // SVG arc calculation
  const clampedSpeed = Math.max(0, Math.min(speed, maxSpeed));
  // Angle from 180 to 0 (PI to 0).
  const angle = Math.PI - (clampedSpeed / maxSpeed) * Math.PI;
  
  // Needle tip coordinates
  const cx = 100;
  const cy = 95;
  const r = 70;
  
  const needleX = cx + r * Math.cos(angle);
  const needleY = cy - r * Math.sin(angle);

  return (
    <div className="bg-black border border-slate-800 rounded-sm p-3 flex flex-col justify-between transition-colors relative h-full">
      <div className="flex justify-between items-start">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Speed</span>
        <span className="text-xs text-cyan-500 font-mono">km/h</span>
      </div>
      
      <div className="flex-1 mt-2 relative flex items-center justify-center">
        <svg viewBox="0 0 200 110" className="w-full h-full max-h-32 drop-shadow-[0_0_12px_rgba(6,182,212,0.15)]">
          {/* Background arc */}
          <path d={`M ${cx - 80} ${cy} A 80 80 0 0 1 ${cx + 80} ${cy}`} fill="none" stroke="#0f172a" strokeWidth="12" strokeLinecap="round" />
          
          {/* Active arc to show progress subtly */}
          <path d={`M ${cx - 80} ${cy} A 80 80 0 0 1 ${cx + 80 * Math.cos(angle)} ${cy - 80 * Math.sin(angle)}`} fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" opacity="0.5" className="transition-all duration-100" />
          
          {/* Tick marks */}
          {[0, 20, 40, 60, 80, 100, 120, 140, 160].map(tick => {
             if (tick > maxSpeed) return null;
             const a = Math.PI - (tick / maxSpeed) * Math.PI;
             const isMajor = tick % 40 === 0;
             const innerR = isMajor ? 62 : 68;
             const tx1 = cx + innerR * Math.cos(a);
             const ty1 = cy - innerR * Math.sin(a);
             const tx2 = cx + 78 * Math.cos(a);
             const ty2 = cy - 78 * Math.sin(a);
             return <line key={tick} x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke={isMajor ? "#64748b" : "#334155"} strokeWidth={isMajor ? "2" : "1"} />
          })}
          
          {/* Needle */}
          <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" className="transition-all duration-100 origin-bottom" />
          
          {/* Center pivot base */}
          <circle cx={cx} cy={cy} r="8" fill="#0891b2" />
          <circle cx={cx} cy={cy} r="3" fill="#020617" />
        </svg>
        
        {/* Digital display in center bottom */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-baseline gap-1 bg-black/80 px-4 py-1 rounded-full border border-slate-800">
          <span className="text-3xl font-light tabular-nums text-white drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]">{Math.round(speed)}</span>
        </div>
      </div>
    </div>
  );
}
