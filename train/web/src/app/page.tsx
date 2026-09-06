"use client";
import React, { useState } from "react";
import { Gauge, Zap, Activity, ShieldAlert, Navigation, Settings2, Power, BatteryCharging } from "lucide-react";

export default function Home() {
  const [throttle, setThrottle] = useState(0);
  const [brake, setBrake] = useState(100);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6 md:p-12 flex flex-col gap-8">
      {/* Header */}
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
            Locomotive Command
          </h1>
          <p className="text-slate-400 text-sm mt-1">System Status: Nominal</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          <span className="text-sm font-medium text-slate-300">Live Telemetry</span>
        </div>
      </header>

      {/* Top Half: Grid of Items */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 flex-1">
        
        {/* Speed */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between hover:bg-slate-900/80 transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
              <Gauge className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Speed</span>
          </div>
          <div className="mt-6">
            <div className="flex items-end gap-2">
              <span className="text-5xl font-light tabular-nums">{Math.round(throttle * 1.5)}</span>
              <span className="text-lg text-slate-400 mb-1">km/h</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
              <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-300" style={{ width: `${(throttle * 1.5) / 1.5}%` }} />
            </div>
          </div>
        </div>

        {/* Traction */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between hover:bg-slate-900/80 transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
              <Zap className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Traction</span>
          </div>
          <div className="mt-6">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-light tabular-nums">{throttle > 0 ? (throttle * 8.4).toFixed(1) : 0}</span>
              <span className="text-lg text-slate-400 mb-1">kN</span>
            </div>
            <p className="text-sm text-emerald-400 mt-2 flex items-center gap-1">
              <Activity className="w-4 h-4" /> Optimal Output
            </p>
          </div>
        </div>

        {/* Signal */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between hover:bg-slate-900/80 transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
              <Navigation className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Next Signal</span>
          </div>
          <div className="mt-6">
            <span className="text-3xl font-medium text-emerald-400 tracking-wider">PROCEED</span>
            <p className="text-sm text-slate-400 mt-2">Distance: 4.2 km</p>
          </div>
        </div>

        {/* Brake Pressure */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between hover:bg-slate-900/80 transition-all">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Brake Pipe</span>
          </div>
          <div className="mt-6">
            <div className="flex items-end gap-2">
              <span className="text-4xl font-light tabular-nums">{(5.0 - (brake / 100) * 5.0).toFixed(2)}</span>
              <span className="text-lg text-slate-400 mb-1">Bar</span>
            </div>
             <div className="w-full bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
              <div className="bg-rose-500 h-full rounded-full transition-all duration-300" style={{ width: `${100 - brake}%` }} />
            </div>
          </div>
        </div>

      </section>

      {/* Bottom Half: Controls */}
      <section className="bg-slate-900/30 border border-slate-800/80 rounded-3xl p-8 backdrop-blur-md">
        <div className="flex items-center gap-3 mb-8">
          <Settings2 className="text-slate-400 w-6 h-6" />
          <h2 className="text-xl font-medium text-slate-200">Operator Controls</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          
          {/* Throttle Control */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Master Controller</label>
              <span className="text-cyan-400 font-mono bg-cyan-400/10 px-2 py-1 rounded">{throttle}%</span>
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
              className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <div className="flex justify-between text-xs text-slate-500 font-medium px-1">
              <span>0 (IDLE)</span>
              <span>50</span>
              <span>100 (MAX)</span>
            </div>
          </div>

          {/* Brake Control */}
          <div className="space-y-6">
             <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Pneumatic Brake</label>
              <span className="text-rose-400 font-mono bg-rose-400/10 px-2 py-1 rounded">{brake}%</span>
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
              className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
            <div className="flex justify-between text-xs text-slate-500 font-medium px-1">
              <span>RELEASED</span>
              <span>APPLICATION</span>
              <span>EMERGENCY</span>
            </div>
          </div>

        </div>

        <div className="mt-12 flex flex-col md:flex-row gap-4 border-t border-slate-800/50 pt-8">
          <button className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-4 rounded-xl flex items-center justify-center gap-2 transition-colors border border-slate-700">
            <Power className="w-5 h-5 text-emerald-400" />
            Main Switch
          </button>
           <button className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-4 rounded-xl flex items-center justify-center gap-2 transition-colors border border-slate-700">
            <BatteryCharging className="w-5 h-5 text-blue-400" />
            Pantograph
          </button>
           <button className="flex-1 bg-rose-900/30 hover:bg-rose-900/50 text-rose-200 py-4 rounded-xl flex items-center justify-center gap-2 transition-colors border border-rose-900/50">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            Emergency Stop
          </button>
        </div>
      </section>
    </div>
  );
}
