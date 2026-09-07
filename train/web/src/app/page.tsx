"use client";
import React, { useState, useEffect, useRef } from "react";
import { Gauge, Zap, Activity, ShieldAlert, Navigation, Settings2, Power, BatteryCharging } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Home() {
  const [throttle, setThrottle] = useState(0);
  const [brake, setBrake] = useState(100);
  const [speed, setSpeed] = useState(0);
  const [weight, setWeight] = useState(1500);
  const [telemetry, setTelemetry] = useState<any[]>([]);

  const speedRef = useRef(0);
  const powerRef = useRef(0);

  useEffect(() => {
    const dt = 0.1; // 100ms step
    const interval = setInterval(() => {
      setSpeed(prev => {
        // Tractive effort curve: Train motors have constant force at low speeds (grip limited) 
        // and constant power at high speeds (effort drops as speed increases: F = P/v)
        const maxTraction = 400; // kN (Maximum starting grip)
        const maxPower = 8000; // kW (Locomotive engine power)
        
        const speed_ms = prev / 3.6; // km/h to m/s
        
        // In real locomotives, the throttle "notch" directly sets the engine power limit
        const currentPower = maxPower * (throttle / 100);
        // It also sets the maximum starting current (grip limit)
        const startingGrip = maxTraction * (throttle / 100);
        
        // Actual Tractive Effort formula: F = P / v, capped by starting grip
        let tractionForce = 0;
        if (throttle > 0) {
            tractionForce = speed_ms < 0.1 
                ? startingGrip 
                : Math.min(startingGrip, currentPower / Math.max(0.1, speed_ms));
        }
        
        const maxBraking = 600; // kN
        const brakingForce = (brake / 100) * maxBraking;
        
        // Realistic Train Resistance (Davis Equation approximation)
        // A (journal/bearing friction) + B (flange friction) * v + C (air resistance) * v^2
        // Rolling friction (A and B) scales linearly with train weight.
        const rollingFriction = 0.01 * weight; 
        const flangeFriction = 0.0002 * weight * prev;
        const airResistance = 0.005 * prev * prev;
        
        const drag = rollingFriction + flangeFriction + airResistance; 
        
        let netForce = tractionForce - drag;
        
        if (prev > 0) {
          netForce -= brakingForce;
        } else if (netForce < 0) {
          netForce = 0; // Prevent moving backward from braking or drag
        }

        // F (kN) / m (t) = a (m/s^2)
        const acceleration = netForce / weight; 
        const acc_kmh_s = acceleration * 3.6; // convert to km/h/s
        
        const newSpeed = Math.max(0, prev + acc_kmh_s * dt);
        speedRef.current = newSpeed;
        powerRef.current = currentPower;
        return newSpeed;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [throttle, brake, weight]);

  // Telemetry Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(prev => {
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        const newPoint = {
          time: timeStr,
          speed: Math.round(speedRef.current),
          power: Math.round(powerRef.current)
        };
        const newTel = [...prev, newPoint];
        return newTel.slice(-60); // Keep last 60 seconds
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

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
              <span className="text-4xl font-light tabular-nums">{Math.round(speed)}</span>
              <span className="text-sm text-slate-500 mb-1">km/h</span>
            </div>
            <div className="w-full bg-slate-900 border border-slate-800 h-2 rounded-sm mt-3 overflow-hidden">
              <div className="bg-cyan-500 h-full transition-all duration-300 rounded-sm" style={{ width: `${Math.min(100, (speed / 160) * 100)}%` }} />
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

      {/* Telemetry Graph */}
      <section className="bg-black border border-slate-800 rounded-sm p-4 h-64 flex flex-col min-h-0">
        <div className="flex items-center gap-2 mb-2">
           <Activity className="text-slate-500 w-4 h-4" />
           <h2 className="text-sm font-medium text-slate-300">Telemetry History</h2>
        </div>
        <div className="flex-1 w-full min-h-0">
           <ResponsiveContainer width="100%" height="100%">
             <LineChart data={telemetry} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
               <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
               <XAxis dataKey="time" stroke="#475569" fontSize={10} tick={{fill: '#475569'}} tickLine={false} axisLine={false} />
               <YAxis yAxisId="left" stroke="#06b6d4" fontSize={10} tick={{fill: '#06b6d4'}} tickLine={false} axisLine={false} />
               <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" fontSize={10} tick={{fill: '#f59e0b'}} tickLine={false} axisLine={false} />
               <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '12px' }} itemStyle={{ color: '#e2e8f0' }} />
               <Line yAxisId="left" type="monotone" dataKey="speed" stroke="#06b6d4" dot={false} strokeWidth={2} name="Speed (km/h)" isAnimationActive={false} />
               <Line yAxisId="right" type="monotone" dataKey="power" stroke="#f59e0b" dot={false} strokeWidth={2} name="Power (kW)" isAnimationActive={false} />
             </LineChart>
           </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom Half: Controls */}
      <section className="bg-black border border-slate-800 rounded-sm p-6 flex flex-col justify-between min-h-0">
        <div className="flex items-center gap-2 mb-4">
          <Settings2 className="text-slate-500 w-4 h-4" />
          <h2 className="text-sm font-medium text-slate-300">Operator Controls</h2>
        </div>

        <div className="flex justify-center gap-16 md:gap-32 flex-1 items-center">
          
          {/* Throttle Control */}
          <div className="flex flex-col items-center gap-4">
            <div className="flex flex-col items-center gap-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Master Controller</label>
              <span className="text-cyan-400 font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-sm text-xs">{throttle}%</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex flex-col justify-between h-40 text-[10px] text-slate-600 font-medium py-1">
                <span>MAX</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>IDLE</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="25"
                value={throttle}
                onChange={(e) => {
                  setThrottle(parseInt(e.target.value));
                  if (parseInt(e.target.value) > 0) setBrake(0);
                }}
                style={{ WebkitAppearance: 'slider-vertical', writingMode: 'bt-lr' }}
                className="h-40 w-4 bg-slate-800 cursor-pointer accent-cyan-500 rounded-sm"
              />
            </div>
          </div>

          {/* Brake Control */}
          <div className="flex flex-col items-center gap-4">
             <div className="flex flex-col items-center gap-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Pneumatic Brake</label>
              <span className="text-rose-400 font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-sm text-xs">{brake}%</span>
            </div>
            <div className="flex items-center gap-4">
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="25"
                value={brake}
                onChange={(e) => {
                  setBrake(parseInt(e.target.value));
                  if (parseInt(e.target.value) > 0) setThrottle(0);
                }}
                style={{ WebkitAppearance: 'slider-vertical', writingMode: 'bt-lr' }}
                className="h-40 w-4 bg-slate-800 cursor-pointer accent-rose-500 rounded-sm"
              />
              <div className="flex flex-col justify-between h-40 text-[10px] text-slate-600 font-medium py-1 text-right">
                <span>EMERG.</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>REL.</span>
              </div>
            </div>
          </div>

        </div>

        <div className="mt-6 pt-4 border-t border-slate-900 flex flex-col gap-4">
          
          <div className="flex flex-col items-center">
            <div className="flex justify-between w-full max-w-md items-center mb-2">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Train Weight (Tons)</label>
              <span className="text-amber-400 font-mono text-xs">{weight} t</span>
            </div>
            <input 
              type="range"
              min="500"
              max="5000"
              step="100"
              value={weight}
              onChange={(e) => setWeight(parseInt(e.target.value))}
              className="w-full max-w-md h-1.5 bg-slate-800 appearance-none cursor-pointer accent-amber-500 rounded-sm"
            />
          </div>

          <div className="flex flex-col md:flex-row gap-3 mt-2">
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
        </div>
      </section>
    </div>
  );
}
