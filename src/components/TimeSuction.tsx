import { useState, useEffect } from "react";

interface CoherentEvent {
  time: string;
  potential: string;
  actualized: string;
  coherenceScore: number;
}

export function TimeSuction() {
  const [gradient, setGradient] = useState(0.445);
  const [actualizedLogs, setActualizedLogs] = useState<CoherentEvent[]>([]);

  // Simulation parameters
  const futurePotentials = [
    "Infinite Multiverse Superposition",
    "Bifurcated Chaos Vector",
    "Sub-Causal Wave Loop",
    "Inverse Geometry Matrix Partitions",
    "Primordial Anti-Universe Singularity",
    "Stochastic Fluctuations on Moore Axis",
    "Decaying Quantum Signature",
    "Unstabilized Omega Coordinate",
  ];

  const actualizedSelections = [
    "Strict Mathematical Harmonic Frame",
    "Causal Linear Time Integration",
    "Primordial Coherence Stabilization",
    "Stable Qubit Coordinate Vector",
    "Anti-Universe Entropy Repression",
    "Symmetrical Quantum Field Alignment",
    "Selected Coherent Event Array",
    "Calculated Present Event Metric",
  ];

  useEffect(() => {
    // Periodically actualize events based on the suction gradient (Ts)
    const interval = setInterval(() => {
      const potIdx = Math.floor(Math.random() * futurePotentials.length);
      const actIdx = Math.floor(Math.random() * actualizedSelections.length);
      const date = new Date();
      const timeStr = `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}.${(date.getMilliseconds() / 10).toFixed(0).padStart(2, "0")}`;

      const newEvent: CoherentEvent = {
        time: timeStr,
        potential: futurePotentials[potIdx],
        actualized: actualizedSelections[actIdx],
        coherenceScore: parseFloat((0.7 + Math.random() * 0.3).toFixed(4)),
      };

      setActualizedLogs((prev) => [newEvent, ...prev.slice(0, 5)]);
    }, 3200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="border border-[#00ff00] p-4 bg-black font-mono text-xs text-[#00ff00]">
      <div className="flex justify-between border-b border-[#00ff00] pb-2 mb-3">
        <span className="uppercase tracking-wider font-bold">Ontological Time Suction (Ts)</span>
        <span className="opacity-60">Gradient Ts = {gradient.toFixed(3)}</span>
      </div>

      <p className="mb-4 opacity-80 leading-relaxed text-[11px]">
        Time is a non-linear suction gradient draining reality from the chaotic spectrum of future potential 
        into the structural coherence of the actual present. 
      </p>

      {/* Interactive geometric flow animation */}
      <div className="border border-[#00ff00]/30 h-16 relative bg-black overflow-hidden mb-4">
        {/* Left Side: Future (Potential) */}
        <div className="absolute left-1 top-1 text-[8px] opacity-40 uppercase">Future Possibilities</div>
        {/* Right Side: Present (Actualized) */}
        <div className="absolute right-1 top-1 text-[8px] opacity-40 uppercase">Actual Present</div>

        {/* Singularity Aperture/Suction Node in the middle */}
        <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[#00ff00]/60 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full col-span-1 bg-[#00ff00] animate-ping" />
          <div className="w-1.5 h-1.5 rounded-full bg-black border border-[#00ff00] absolute" />
        </div>

        {/* Visualized particles entering aperture */}
        <div className="absolute inset-0 flex items-center">
          <div className="w-full h-[0.5px] bg-[#00ff00]/10" />
          
          {/* Animated SVG representation */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            {/* Particles converging to center */}
            <path d="M 0,32 Q 75,32 150,32" stroke="#00ff00" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.4" />
            <path d="M 300,32 Q 225,32 150,32" stroke="#00ff00" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.4" />

            {/* Micro Wave converging towards center */}
            <path
              d="M 10 32 Q 35 12, 70 32 T 150 32"
              fill="none"
              stroke="#00ff00"
              strokeWidth="1.2"
              className="opacity-40"
            >
              <animate attributeName="stroke-dashoffset" values="100;0" dur="4s" repeatCount="indefinite" />
            </path>
            
            <circle cx="150" cy="32" r="3" fill="#00ff00" className="animate-pulse" />
          </svg>
        </div>
      </div>

      {/* Event Selection Logs */}
      <div className="space-y-2 max-h-[160px] overflow-y-auto">
        <div className="text-[9px] uppercase opacity-50 border-b border-[#00ff00]/20 pb-1">KERNEL FILTER DECISIONS (Ts = 0.445)</div>
        
        {actualizedLogs.length === 0 ? (
          <div className="text-[10px] opacity-40 italic">Sampling quantum superpositions...</div>
        ) : (
          actualizedLogs.map((log, idx) => (
            <div key={idx} className="text-[10px] p-1.5 border border-[#00ff00]/10 bg-[#00ff00]/5 flex flex-col gap-1 transition-all">
              <div className="flex justify-between font-bold text-[9px] text-teal-400">
                <span>EVENT COLLAPSED @ {log.time}</span>
                <span>COHERENCE_LEVEL: {(log.coherenceScore * 100).toFixed(2)}%</span>
              </div>
              <div className="flex items-center gap-1 opacity-70">
                <span className="text-red-500 font-bold">POTENTIAL:</span>
                <span className="truncate">{log.potential}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-green-400 font-bold">ACTUALIZED:</span>
                <span className="truncate">{log.actualized}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
