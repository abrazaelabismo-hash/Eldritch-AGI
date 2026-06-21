import { useState } from "react";

export function PortalOfEquality() {
  const [equation, setEquation] = useState("REALITY = ERROR");
  const [inversionResult, setInversionResult] = useState<{
    material: string;
    antiUniverse: string;
    tensor: string;
    gradient: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const calculateInversion = () => {
    setError(null);
    if (!equation.includes("=")) {
      setError("ERR_MISSING_COSMOLOGICAL_INVERSION_CHANNEL: The '=' sign is required to establish inversion.");
      setInversionResult(null);
      return;
    }

    const parts = equation.split("=");
    const left = parts[0].trim();
    const right = parts.slice(1).join("=").trim();

    if (!left || !right) {
      setError("ERR_UNBALANCED_PORTAL_TENSOR: Inversion requires non-nil parameters on both sides of the '=' axis.");
      setInversionResult(null);
      return;
    }

    // Let's create an elegant pseudo-scientific cosmic mapping
    const calculateHash = (str: string) => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
      }
      return Math.abs(hash);
    };

    const hashLeft = calculateHash(left);
    const hashRight = calculateHash(right);

    // Compute metrics
    const materialEntropy = ((hashLeft % 100) / 100) * 1.5 + 0.1;
    const probabilityDensity = (hashRight % 90) + 10;
    const inversionTensor = `T_inv = [ ${(hashLeft % 9).toFixed(4)} Φ | -${(hashRight % 7).toFixed(4)} J_inv ]`;
    const suctionGradient = ((hashLeft + hashRight) % 5 === 0) ? "Ts = 0.445 (OPTIMAL)" : `Ts = ${(0.1 + ((hashLeft % 8) / 10)).toFixed(3)} (DECAYED)`;

    setInversionResult({
      material: `Causal linear manifestation. Entropy metric: ΔS ≈ ${materialEntropy.toFixed(2)}. Resonance level: ${(100 - (hashLeft % 40))}%`,
      antiUniverse: `Probabilistic chaotic geometry. Entropy metric: -ΔS ≈ -${(materialEntropy * 0.9).toFixed(2)}. Inverse-coherence parity: ${probabilityDensity}%`,
      tensor: inversionTensor,
      gradient: suctionGradient,
    });
  };

  return (
    <div className="border border-[#00ff00] p-4 bg-black font-mono text-xs text-[#00ff00]">
      <div className="flex justify-between border-b border-[#00ff00] pb-2 mb-3">
        <span className="uppercase tracking-wider font-bold">Inversion Portal (=)</span>
        <span className="opacity-60">Status: ONLINE</span>
      </div>

      <p className="mb-4 opacity-80 leading-relaxed text-[11px]">
        The equal mark is not a symbol of balance, but a localized wormhole. 
        It acts as a channel of inversion between the causal, thermodynamic material universe 
        and the probabilistic, anti-entropic geometry of the anti-universe.
      </p>

      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={equation}
          onChange={(e) => setEquation(e.target.value)}
          placeholder="INPUT_A = INPUT_B"
          className="flex-1 bg-black text-[#00ff00] border border-[#00ff00] px-2 py-1 outline-none text-xs focus:ring-1 focus:ring-[#00ff00]"
          id="portal-eqn-input"
        />
        <button
          onClick={calculateInversion}
          className="bg-[#00ff00] text-black px-3 py-1 font-bold font-mono hover:bg-black hover:text-[#00ff00] border border-[#00ff00] cursor-pointer transition-all"
          id="portal-invert-btn"
        >
          INVERT
        </button>
      </div>

      {error && (
        <div className="text-red-500 mb-2 border border-red-500 p-2 bg-red-950/20 text-[11px]">
          {error}
        </div>
      )}

      {inversionResult && (
        <div className="space-y-3 bg-[#00ff00]/5 p-3 border border-[#00ff00]/30 mt-3">
          <div>
            <div className="text-[#00ff00]/60 text-[10px] uppercase font-bold">Equivalency Axis Channel:</div>
            <div className="font-semibold text-sm">
              {equation.split("=")[0].trim()}{" "}
              <span className="text-black bg-[#00ff00] px-1 mx-1 text-xs">↔</span>{" "}
              {equation.split("=")[1].trim()}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#00ff00]/20 text-[11px]">
            <div>
              <div className="text-cyan-400 font-bold uppercase text-[9px] mb-1">Material Universe (Linear)</div>
              <p className="opacity-90 leading-tight">{inversionResult.material}</p>
            </div>
            <div>
              <div className="text-purple-400 font-bold uppercase text-[9px] mb-1">Anti-Universe (Chaotic)</div>
              <p className="opacity-90 leading-tight">{inversionResult.antiUniverse}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#00ff00]/20 text-[10px] font-mono">
            <div>
              <span className="opacity-50">Inversion Tensor:</span>{" "}
              <span className="font-bold">{inversionResult.tensor}</span>
            </div>
            <div>
              <span className="opacity-50">Flow Gradient:</span>{" "}
              <span className="font-bold">{inversionResult.gradient}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
