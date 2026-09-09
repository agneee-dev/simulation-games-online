import React from 'react';

export default function MeterCard({
  title,
  icon,
  iconColorClass,
  value,
  unit,
  progress,
  progressColorClass,
  subtext,
  className,
}: {
  title: string;
  icon: React.ReactNode;
  iconColorClass: string;
  value: React.ReactNode;
  unit?: string;
  progress?: number;
  progressColorClass?: string;
  subtext?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-black border border-slate-800 rounded-sm p-2 flex flex-col justify-between hover:bg-slate-900 transition-colors ${className || ''}`}>
      <div className="flex justify-between items-start">
        <div className={`p-2 bg-slate-900 rounded-sm border border-slate-800 ${iconColorClass}`}>
          {icon}
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
      </div>
      <div className="mt-4">
        <div className="flex items-end gap-2">
          {typeof value === "string" || typeof value === "number" ? (
             <span className={unit ? "text-5xl font-light tabular-nums" : `text-3xl font-medium tracking-wider ${iconColorClass}`}>{value}</span>
          ) : (
            value
          )}
          {unit && <span className="text-base text-slate-500 mb-1">{unit}</span>}
        </div>
        {progress !== undefined && (
          <div className="w-full bg-slate-900 border border-slate-800 h-2 rounded-sm mt-3 overflow-hidden">
            <div className={`${progressColorClass} h-full transition-all duration-300 rounded-sm`} style={{ width: `${Math.min(100, progress)}%` }} />
          </div>
        )}
        {subtext}
      </div>
    </div>
  );
}
