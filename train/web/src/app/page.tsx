"use client";
import React, { useState, useEffect, useRef } from "react";
import { Gauge, Zap, Activity, ShieldAlert, Navigation, Settings2, Power, BatteryCharging, Lightbulb } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

import MeterCard from '../components/MeterCard';
import Speedometer from '../components/Speedometer';
import SignalDisplay from '../components/SignalDisplay';
import { useTrainPhysics } from '../hooks/useTrainPhysics';

export default function Home() {
  const [throttle, setThrottle] = useState(0);
  const [brake, setBrake] = useState(100);
  const [weight, setWeight] = useState(1500);
  const [baseTraction, setBaseTraction] = useState(0);
  const [stepTraction, setStepTraction] = useState(2000);
  const [overheadPower, setOverheadPower] = useState(25000);
  const [poweredAxlesPercent, setPoweredAxlesPercent] = useState(20);
  const [signalAspect, setSignalAspect] = useState<'green' | 'yellow' | 'double-yellow' | 'red'>('green');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [telemetry, setTelemetry] = useState<any[]>([]);

  const [mainSwitch, setMainSwitch] = useState(false);
  const [leadPanto, setLeadPanto] = useState(false);
  const [rearPanto, setRearPanto] = useState(false);
  const [headlights, setHeadlights] = useState(false);
  const [sideLights, setSideLights] = useState(false);

  const { speed, speedRef, powerRef } = useTrainPhysics({
    throttle,
    brake,
    weight,
    mainSwitch,
    leadPanto,
    rearPanto,
    baseTraction,
    stepTraction,
    overheadPower,
    poweredAxlesPercent
  });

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

  const meters = [
    {
      title: "Traction",
      icon: <Zap className="w-5 h-5" />,
      iconColorClass: "!text-amber-400",
      value: (throttle > 0 && mainSwitch && (leadPanto || rearPanto)) ? (Math.min(baseTraction + (throttle / 25) * stepTraction, overheadPower) / 20).toFixed(1) : 0,
      unit: "kN",
      subtext: (
        <p className="text-[11px] text-emerald-500 mt-2 flex items-center gap-1">
          <Activity className="w-3 h-3" /> Optimal Output
        </p>
      ),
    },
    {
      title: "Brake Pipe",
      icon: <ShieldAlert className="w-5 h-5" />,
      iconColorClass: "!text-rose-400",
      value: (5.0 - (brake / 100) * 5.0).toFixed(2),
      unit: "Bar",
      progress: 100 - brake,
      progressColorClass: "bg-rose-500",
    },
    {
      title: "Train Props",
      icon: <Settings2 className="w-5 h-5" />,
      iconColorClass: "!text-purple-400",
      value: weight,
      unit: "t",
      subtext: (
        <p className="text-xs text-slate-500 mt-1">Length: 450 m</p>
      ),
    },
    {
      title: "Power Draw",
      icon: <BatteryCharging className="w-5 h-5" />,
      iconColorClass: "!text-blue-400",
      value: (throttle > 0 && mainSwitch && (leadPanto || rearPanto)) ? Math.round(Math.min(baseTraction + (throttle / 25) * stepTraction, overheadPower)) : 0,
      unit: "kW",
      progress: (throttle > 0 && mainSwitch && (leadPanto || rearPanto)) ? (Math.min(baseTraction + (throttle / 25) * stepTraction, overheadPower) / overheadPower) * 100 : 0,
      progressColorClass: "bg-blue-500",
      subtext: (
        <p className={`text-[11px] mt-2 flex items-center gap-1 ${(leadPanto || rearPanto) ? 'text-blue-500' : 'text-slate-500'}`}>
          <Power className="w-3 h-3" /> {(leadPanto || rearPanto) ? 'Pantograph UP' : 'Pantograph DOWN'}
        </p>
      ),
    }
  ];

  const switchGroups = [
    {
      title: "Main Control",
      switches: [
        {
          id: 'main',
          label: <>Main<br/>Switch</>,
          icon: Power,
          active: mainSwitch,
          toggle: () => setMainSwitch(!mainSwitch),
          activeText: 'text-white',
          activeStyles: 'bg-emerald-900/50 border-white text-white shadow-[0_0_30px_rgba(16,185,129,0.6)]'
        }
      ]
    },
    {
      title: "Pentograph Control",
      switches: [
        {
          id: 'leadPanto',
          label: <>Lead<br/>Panto</>,
          icon: BatteryCharging,
          active: leadPanto,
          toggle: () => {
            setLeadPanto(!leadPanto);
            if (!leadPanto) setRearPanto(false);
          },
          activeText: 'text-white',
          activeStyles: 'bg-blue-900/50 border-white text-white shadow-[0_0_30px_rgba(59,130,246,0.6)]'
        },
        {
          id: 'rearPanto',
          label: <>Rear<br/>Panto</>,
          icon: BatteryCharging,
          active: rearPanto,
          toggle: () => {
            setRearPanto(!rearPanto);
            if (!rearPanto) setLeadPanto(false);
          },
          activeText: 'text-white',
          activeStyles: 'bg-blue-900/50 border-white text-white shadow-[0_0_30px_rgba(59,130,246,0.6)]'
        }
      ]
    },
    {
      title: "Lighting",
      switches: [
        {
          id: 'headlights',
          label: <>Head<br/>Lights</>,
          icon: Lightbulb,
          active: headlights,
          toggle: () => setHeadlights(!headlights),
          activeText: 'text-white',
          activeStyles: 'bg-amber-900/50 border-white text-white shadow-[0_0_30px_rgba(245,158,11,0.6)]'
        },
        {
          id: 'sideLights',
          label: <>Side<br/>Lights</>,
          icon: Lightbulb,
          active: sideLights,
          toggle: () => setSideLights(!sideLights),
          activeText: 'text-white',
          activeStyles: 'bg-amber-900/50 border-white text-white shadow-[0_0_30px_rgba(245,158,11,0.6)]'
        }
      ]
    }
  ];

  return (
    <div className="overflow-hidden bg-black text-slate-100 font-sans p-4 md:p-6 flex flex-col gap-4" style={{ zoom: 0.8, height: "125dvh" }}>
      {/* Header */}
      <div className="bg-black border border-slate-800 rounded-sm h-14 w-full shrink-0 flex items-center justify-between px-4 relative z-50">
        <div className="flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-slate-500" />
          <span className="font-bold tracking-widest text-slate-300 uppercase">Train Simulator</span>
        </div>
        <button 
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          className="p-2 hover:bg-slate-800 rounded-md transition-colors"
        >
          <Settings2 className="w-5 h-5 text-slate-400 hover:text-white" />
        </button>
        
        {isSettingsOpen && (
          <div className="absolute top-16 right-4 w-80 bg-slate-950 border border-slate-800 rounded-md shadow-2xl p-4 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-widest border-b border-slate-800 pb-2">Settings</h3>
            
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-400">
                <label>Train Weight (Tons)</label>
                <span className="text-amber-400 font-mono">{weight} t</span>
              </div>
              <input type="range" min="500" max="5000" step="100" value={weight} onChange={(e) => setWeight(parseInt(e.target.value))} className="w-full accent-amber-500" />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-400">
                <label>Base Traction (kW)</label>
                <span className="text-cyan-400 font-mono">{baseTraction} kW</span>
              </div>
              <input type="range" min="0" max="4000" step="100" value={baseTraction} onChange={(e) => setBaseTraction(parseInt(e.target.value))} className="w-full accent-cyan-500" />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-400">
                <label>Step Traction (kW/25%)</label>
                <span className="text-emerald-400 font-mono">{stepTraction} kW</span>
              </div>
              <input type="range" min="500" max="4000" step="100" value={stepTraction} onChange={(e) => setStepTraction(parseInt(e.target.value))} className="w-full accent-emerald-500" />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-400">
                <label>Overhead Power (kW)</label>
                <span className="text-purple-400 font-mono">{overheadPower} kW</span>
              </div>
              <input type="range" min="5000" max="50000" step="1000" value={overheadPower} onChange={(e) => setOverheadPower(parseInt(e.target.value))} className="w-full accent-purple-500" />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-400">
                <label>Powered Axles (%)</label>
                <span className="text-pink-400 font-mono">{poweredAxlesPercent}%</span>
              </div>
              <input type="range" min="5" max="100" step="5" value={poweredAxlesPercent} onChange={(e) => setPoweredAxlesPercent(parseInt(e.target.value))} className="w-full accent-pink-500" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-400">
                <label>Signal Aspect (Test)</label>
                <span className="text-emerald-400 font-mono capitalize">{signalAspect}</span>
              </div>
              <select 
                value={signalAspect} 
                onChange={(e) => setSignalAspect(e.target.value as any)} 
                className="w-full bg-slate-900 border border-slate-800 text-slate-300 text-xs p-1 rounded-sm focus:outline-none focus:border-slate-600"
              >
                <option value="green">Green (Proceed)</option>
                <option value="yellow">Yellow (Caution)</option>
                <option value="double-yellow">Double Yellow (Adv. Caution)</option>
                <option value="red">Red (Danger)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Top Half: Grid of Items */}
      <section className="grid grid-cols-6 grid-rows-2 gap-4 flex-1 min-h-0">
        
        <Speedometer speed={speed} maxSpeed={160} />
        <MeterCard {...meters[0]} />
        <SignalDisplay aspect={signalAspect} distance="4.2 km" />

        {/* Telemetry Graph */}
        <div className="col-span-2 bg-black border border-slate-800 rounded-sm p-2 flex flex-col min-h-0">
          <div className="flex-1 w-full min-h-0">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={telemetry} margin={{ top: 10, right: -10, left: -35, bottom: -5 }}>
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
        </div>
        
        <div className="bg-black border border-slate-800 rounded-sm min-h-0 hidden md:block" />

        {meters.slice(1).map((meter, i) => (
          <MeterCard key={`meter-bottom-${i}`} {...meter} />
        ))}
        
        <div className="bg-black border border-slate-800 rounded-sm min-h-0 hidden md:block" />

      </section>

      {/* Bottom Half: Controls */}
      <section className="bg-black border border-slate-800 rounded-sm p-4 md:p-6 flex flex-col flex-1 min-h-0">
        <div className="flex items-center gap-2 mb-4 shrink-0">
          <Settings2 className="text-slate-500 w-4 h-4" />
          <h2 className="text-base font-medium text-slate-300">Operator Controls</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 flex-1 min-h-0 place-items-center">
          
          {/* Throttle Control */}
          <div className="flex flex-col items-center gap-4 w-full">
            <div className="flex flex-col items-center gap-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Master Controller</label>
              <span className="text-cyan-400 font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-sm text-sm">{throttle}%</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex flex-col justify-between h-32 md:h-40 text-xs text-slate-600 font-medium py-1">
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
                className="h-32 md:h-40 w-4 bg-slate-800 cursor-pointer accent-cyan-500 rounded-sm"
              />
            </div>
          </div>

          {/* Center: Brake Control */}
          <div className="flex flex-col items-center gap-4 w-full">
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
                className="h-32 md:h-40 w-4 bg-slate-800 cursor-pointer accent-rose-500 rounded-sm"
              />
              <div className="flex flex-col justify-between h-32 md:h-40 text-[10px] text-slate-600 font-medium py-1 text-right">
                <span>EMERG.</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>REL.</span>
              </div>
            </div>
          </div>

          {/* Center Right: Power Controls */}
          <div className="flex flex-col gap-6 w-full max-w-sm">
            <div className="flex flex-col gap-4 w-full">
              {switchGroups.slice(0, 2).map((group, gIdx) => (
                <div key={gIdx} className="flex flex-col gap-3 bg-slate-900/50 border border-slate-800 p-3 rounded-md">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">{group.title}</span>
                  <div className="grid grid-cols-2 gap-3">
                    {group.switches.map((sw) => {
                      const Icon = sw.icon;
                      return (
                        <button 
                          key={sw.id}
                          onClick={sw.toggle}
                          className={`w-24 h-24 mx-auto rounded-xl flex flex-col items-center justify-center gap-1 transition-all border ${sw.active ? sw.activeStyles : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-400'}`}
                        >
                          <Icon className={`w-5 h-5 transition-colors ${sw.active ? sw.activeText : 'text-slate-600'}`} />
                          <span className="text-[9px] uppercase tracking-wider font-semibold text-center leading-tight">{sw.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Aux Controls */}
          <div className="flex flex-col gap-6 w-full max-w-sm">
            <div className="flex flex-col gap-4 w-full">
              {switchGroups.slice(2).map((group, gIdx) => (
                <div key={gIdx} className="flex flex-col gap-3 bg-slate-900/50 border border-slate-800 p-3 rounded-md">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">{group.title}</span>
                  <div className="grid grid-cols-2 gap-3">
                    {group.switches.map((sw) => {
                      const Icon = sw.icon;
                      return (
                        <button 
                          key={sw.id}
                          onClick={sw.toggle}
                          className={`w-16 h-16 mx-auto rounded-xl flex flex-col items-center justify-center gap-1 transition-all border ${sw.active ? sw.activeStyles : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-400'}`}
                        >
                          <Icon className={`w-5 h-5 transition-colors ${sw.active ? sw.activeText : 'text-slate-600'}`} />
                          <span className="text-[9px] uppercase tracking-wider font-semibold text-center leading-tight">{sw.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
