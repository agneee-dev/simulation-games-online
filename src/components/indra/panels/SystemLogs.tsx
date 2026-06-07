'use client';
import { useIndraStore } from '@/store/indraStore';
import { Terminal } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function SystemLogs() {
  const { logs } = useIndraStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  
  // To keep it auto-scrolled to top (newest first) or bottom
  // Since we prepend logs, newest is at top, so we don't need to auto-scroll down.
  
  return (
    <div className="flex flex-col h-full bg-card border-t border-border overflow-hidden">
      <div className="px-4 py-2 border-b border-border bg-muted/30 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        <Terminal className="w-4 h-4" />
        System Event Log
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-base">
        {logs.map((log) => {
          let colorClass = 'text-muted-foreground';
          if (log.type === 'Warning') colorClass = 'text-orange-400';
          if (log.type === 'Error') colorClass = 'text-destructive';
          if (log.type === 'Success') colorClass = 'text-green-400';
          
          return (
            <div key={log.id} className="flex gap-3">
              <span className="text-muted-foreground/50 shrink-0">[{log.time}]</span>
              <span className={colorClass}>{log.message}</span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
