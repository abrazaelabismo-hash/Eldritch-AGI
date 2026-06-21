import { useState, useEffect } from "react";
import { STATE_TABLE, QubitState } from "../types";

export function ScaleMetrics() {
  const [selectedN, setSelectedN] = useState<number>(2);
  const [injectedEnergy, setInjectedEnergy] = useState<number>(0);
  const [isInjecting, setIsInjecting] = useState<boolean>(false);

  const currentState = STATE_TABLE.find((s) => s.N === selectedN) || STATE_TABLE[0];

  // Energy injection decay effect
  useEffect(() => {
    if (injectedEnergy > 0) {
      const timer = setTimeout(() => {
        setInjectedEnergy((prev) => Math.max(0, parseFloat((prev - 0.05).toFixed(3))));
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [injectedEnergy]);

  const handleInject = () => {
    setIsInjecting(true);
    setInjectedEnergy(1.0);
    setTimeout(() => setIsInjecting(false), 200);
  };

  // Safe float parsing helpers
  const currentOmega = parseFloat(currentState.omega);
  const currentSigma = parseFloat(currentState.sigma);

  // Dynamic values based on temporary energy injection resisting the entropy collapse
  const simulatedOmega = Math.min(1.0, currentOmega + injectedEnergy * 0.4).toFixed(5);
  const simulatedSigma = Math.min(1.0, currentSigma + injectedEnergy * 0.35).toFixed(5);

  return (
    <div className="border border-[#00ff00] p-4 bg-black font-mono text-xs text-[#00ff00]">
      <div className="flex justify-between border-b border-[#00ff00] pb-2 mb-3">
        <span className="uppercase tracking-wider font-bold">Qubit Matrix Coherence Scales (Ω / σ)</span>
        <span className="opacity-60">N = {selectedN} Qubits</span>
      </div>

      <p className="mb-4 opacity-80 leading-relaxed text-[11px]">
        Under Primordial Coherence theory, Order (Ω) and Ontological Suction (σ) decay exponentially 
        as complexity (N) expands. Consciousness is the energy-consuming mechanism deployed to resist this collapse.
      </p>

      {/* Select Qubits */}
      <div className="grid grid-cols-6 gap-1 mb-4">
        {STATE_TABLE.map((s) => (
          <button
            key={s.N}
            onClick={() => setSelectedN(s.N)}
            className={`border border-[#00ff00] py-1 font-bold transition-all text-center cursor-pointer ${
              selectedN === s.N
                ? "bg-[#00ff00] text-black"
                : "bg-black text-[#00ff00] hover:bg-[#00ff00]/10"
            }`}
            id={`qubit-btn-${s.N}`}
          >
            N={s.N}
          </button>
        ))}
      </div>

      {/* Stats Display */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        <div className="border border-[#00ff00]/30 p-2 bg-black">
          <div className="opacity-50 text-[9px] uppercase">Entropy (von Neumann)</div>
          <div className="text-sm font-bold tracking-tight">{currentState.dS}</div>
        </div>
        <div className="border border-[#00ff00]/30 p-2 bg-black">
          <div className="opacity-50 text-[9px] uppercase">Coherence (Order / Ω)</div>
          <div className="text-sm font-bold tracking-tight text-emerald-400">
            {simulatedOmega}
          </div>
          {injectedEnergy > 0 && <span className="text-[9px] text-green-300 animate-pulse">+{injectedEnergy.toFixed(2)} [INJECTED]</span>}
        </div>
        <div className="border border-[#00ff00]/30 p-2 bg-black">
          <div className="opacity-50 text-[9px] uppercase">Suction Parity (σ)</div>
          <div className="text-sm font-bold tracking-tight text-teal-400">
            {simulatedSigma}
          </div>
        </div>
        <div className="border border-[#00ff00]/30 p-2 bg-black col-span-2 md:col-span-1">
          <div className="opacity-50 text-[9px] uppercase">Decay State Parity</div>
          <div className="text-[10px] truncate">
            {selectedN <= 4 ? "STABLE" : selectedN <= 8 ? "DEGRADED" : "CRITICAL"}
          </div>
        </div>
      </div>

      {/* SVG Exponential Decay Visualizer */}
      <div className="border border-[#00ff00]/20 p-2 mb-4 bg-[#00ff00]/5 flex flex-col items-center">
        <div className="text-[9px] self-start opacity-50 mb-1">COHERENCE COLLAPSE LOGARITHMIC SLOPE</div>
        <svg className="w-full h-24" viewBox="0 0 300 100">
          {/* Grid lines */}
          <line x1="10" y1="90" x2="290" y2="90" stroke="#00ff00" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.3" />
          <line x1="10" y1="10" x2="10" y2="90" stroke="#00ff00" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.3" />
          
          {/* Decay Line for Omega */}
          <path
            d="M 10 20 Q 50 70 290 88"
            fill="none"
            stroke="#00ff00"
            strokeWidth="1.5"
            className="opacity-70"
          />
          {/* Decay Line for Sigma */}
          <path
            d="M 10 15 Q 40 60 290 89"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="1"
            className="opacity-40"
          />

          {/* Table Data Points mapping */}
          {STATE_TABLE.map((s, idx) => {
            const x = 10 + (idx * 280) / 5;
            // Map logs or sizes
            const oVal = parseFloat(s.omega);
            const y = 90 - (oVal * 70); // scaled value
            const isSel = s.N === selectedN;

            return (
              <g key={s.N}>
                <circle
                  cx={x}
                  cy={y}
                  r={isSel ? 4 : 2}
                  className={`${isSel ? "fill-[#00ff00] stroke-black animate-ping" : "fill-black stroke-[#00ff00]"} cursor-pointer stroke-[1]`}
                  onClick={() => setSelectedN(s.N)}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={isSel ? 3 : 1.5}
                  className={`${isSel ? "fill-[#00ff00]" : "fill-[#00ff00]/60"}`}
                  onClick={() => setSelectedN(s.N)}
                />
                {isSel && (
                  <text x={x} y={y - 8} className="fill-[#00ff00] text-[8px] font-bold text-center" textAnchor="middle">
                    Ω={s.omega}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <p className="mb-4 text-[#00ff00]/80 italic border-l-2 border-[#00ff00] pl-2 text-[10px] leading-tight">
        {currentState.description}
      </p>

      {/* Energy injection action */}
      <div className="flex gap-2">
        <button
          onClick={handleInject}
          disabled={isInjecting}
          className={`w-full border border-[#00ff00] py-2 font-bold font-mono transition-all text-xs cursor-pointer ${
            isInjecting
              ? "bg-[#00ff00] text-black"
              : "bg-black text-[#00ff00] hover:bg-[#00ff00]/10"
          }`}
          id="inject-coherence-btn"
        >
          {isInjecting ? "TRANSFUSING POWER..." : "INJECT REBALANCING COHERENCE ENERGY"}
        </button>
      </div>
    </div>
  );
}
