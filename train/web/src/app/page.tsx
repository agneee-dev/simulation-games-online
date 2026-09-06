"use client";
import React, { useState } from "react";
import { Gauge, Zap, Activity, ShieldAlert, Navigation, Settings2, Power, BatteryCharging } from "lucide-react";

export default function Home() {
  const [throttle, setThrottle] = useState(0);
  const [brake, setBrake] = useState(100);

  return (
    <div className="h-[100dvh] overflow-hidden bg-black text-slate-100 font-sans p-4 md:p-6 flex flex-col gap-4">
      {/* Header */}
      <header className="flex justify-between items-center mb-2">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Locomotive Command
          </h1>
          <p className="text-slate-400 text-xs mt-1">System Status: Nominal</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-sm bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-sm h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-xs font-medium text-slate-300">Live Telemetry</span>
        </div>
      </header>

      {/* Top Half: Grid of Items */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1 min-h-0">
        
        {/* Speed */}
        <div className="bg-black border border-slate-800 rounded-sm p-4 flex flex-col justify-between hover:bg-slate-900 transition-colors">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-slate-900 rounded-sm text-cyan-400 border border-slate-800">
              <Gauge className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Speed</span>
          </div>
          <div className="mt-4">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-light tabular-nums">{Math.round(throttle * 1.5)}</span>
              <span className="text-sm text-slate-500 mb-1">km/h</span>
            </div>
            <div className="w-full bg-slate-900 border border-slate-800 h-2 rounded-sm mt-3 overflow-hidden">
              <div className="bg-cyan-500 h-full transition-all duration-300 rounded-sm" style={{ width: `${(throttle * 1.5) / 1.5}%` }} />
            </div>
          </div>
        </div>

        {/* Traction */}
        <div className="bg-black border border-slate-800 rounded-sm p-4 flex flex-col justify-between hover:bg-slate-900 transition-colors">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-slate-900 rounded-sm text-amber-400 border border-slate-800">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Traction</span>
          </div>
          <div className="mt-4">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-light tabular-nums">{throttle > 0 ? (throttle * 8.4).toFixed(1) : 0}</span>
              <span className="text-sm text-slate-500 mb-1">kN</span>
            </div>
            <p className="text-[10px] text-emerald-500 mt-2 flex items-center gap-1">
              <Activity className="w-3 h-3" /> Optimal Output
            </p>
          </div>
        </div>

        {/* Signal */}
        <div className="bg-black border border-slate-800 rounded-sm p-4 flex flex-col justify-between hover:bg-slate-900 transition-colors">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-slate-900 rounded-sm text-emerald-400 border border-slate-800">
              <Navigation className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Next Signal</span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-medium text-emerald-500 tracking-wider">PROCEED</span>
            <p className="text-[10px] text-slate-500 mt-1">Distance: 4.2 km</p>
          </div>
        </div>

        {/* Brake Pressure */}
        <div className="bg-black border border-slate-800 rounded-sm p-4 flex flex-col justify-between hover:bg-slate-900 transition-colors">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-slate-900 rounded-sm text-rose-400 border border-slate-800">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Brake Pipe</span>
          </div>
          <div className="mt-4">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-light tabular-nums">{(5.0 - (brake / 100) * 5.0).toFixed(2)}</span>
              <span className="text-sm text-slate-500 mb-1">Bar</span>
            </div>
             <div className="w-full bg-slate-900 border border-slate-800 h-2 rounded-sm mt-3 overflow-hidden">
              <div className="bg-rose-500 h-full transition-all duration-300 rounded-sm" style={{ width: `${100 - brake}%` }} />
            </div>
          </div>
        </div>

      </section>

      {/* Bottom Half: Controls */}
      <section className="bg-black border border-slate-800 rounded-sm p-6 flex flex-col justify-between min-h-0">
        <div className="flex items-center gap-2 mb-4">
          <Settings2 className="text-slate-500 w-4 h-4" />
          <h2 className="text-sm font-medium text-slate-300">Operator Controls</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
          
          {/* Throttle Control */}
          <div className="space-y-3 flex flex-col justify-center">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Master Controller</label>
              <span className="text-cyan-400 font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-sm text-xs">{throttle}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={throttle}
              onChange={(e) => {
                setThrottle(parseInt(e.target.value));
                if (parseInt(e.target.value) > 0) setBrake(0);
              }}
              className="w-full h-1.5 bg-slate-800 appearance-none cursor-pointer accent-cyan-500 rounded-sm"
            />
            <div className="flex justify-between text-[10px] text-slate-600 font-medium px-1">
              <span>0 (IDLE)</span>
              <span>50</span>
              <span>100 (MAX)</span>
            </div>
          </div>

          {/* Brake Control */}
          <div className="space-y-3 flex flex-col justify-center">
             <div className="flex justify-between items-center">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Pneumatic Brake</label>
              <span className="text-rose-400 font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-sm text-xs">{brake}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={brake}
              onChange={(e) => {
                setBrake(parseInt(e.target.value));
                if (parseInt(e.target.value) > 0) setThrottle(0);
              }}
              className="w-full h-1.5 bg-slate-800 appearance-none cursor-pointer accent-rose-500 rounded-sm"
            />
            <div className="flex justify-between text-[10px] text-slate-600 font-medium px-1">
              <span>RELEASED</span>
              <span>APPLICATION</span>
              <span>EMERGENCY</span>
            </div>
          </div>

        </div>

        <div className="mt-6 flex flex-col md:flex-row gap-3 pt-4 border-t border-slate-900">
          <button className="flex-1 bg-black hover:bg-slate-900 text-slate-300 py-3 rounded-sm flex items-center justify-center gap-2 transition-colors border border-slate-800">
            <Power className="w-4 h-4 text-emerald-500" />
            <span className="text-xs uppercase tracking-wider font-semibold">Main Switch</span>
          </button>
           <button className="flex-1 bg-black hover:bg-slate-900 text-slate-300 py-3 rounded-sm flex items-center justify-center gap-2 transition-colors border border-slate-800">
            <BatteryCharging className="w-4 h-4 text-blue-500" />
            <span className="text-xs uppercase tracking-wider font-semibold">Pantograph</span>
          </button>
           <button className="flex-1 bg-black hover:bg-rose-950/30 text-rose-300 py-3 rounded-sm flex items-center justify-center gap-2 transition-colors border border-rose-900/50">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <span className="text-xs uppercase tracking-wider font-semibold">Emergency Stop</span>
          </button>
        </div>
      </section>
    </div>
  );
}
