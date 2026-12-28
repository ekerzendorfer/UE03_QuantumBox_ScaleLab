import React, { useEffect, useState } from 'react';
import { AlertTriangle, ChevronDown } from 'lucide-react';
import { CONSTANTS, compute1DBox } from '../physics/quantum';
import { SciNum, fmtSciUnicode, getSpectralRegion } from '../physics/format';
import { MathFormula } from './MathFormula';

export interface PolyenePreset {
  key: 'butadiene' | 'hexatriene' | 'octatetraene' | 'betacarotene';
  name: string;
  N: number;
  L_nm: number;
  exp_nm: number;
  unlockedOnly: boolean;
}

const POLYENE_PRESETS: PolyenePreset[] = [
  { key: 'butadiene', name: '1,3-Butadiene', N: 4, L_nm: 0.578, exp_nm: 217, unlockedOnly: false },
  { key: 'hexatriene', name: '1,3,5-Hexatriene (G1)', N: 6, L_nm: 0.730, exp_nm: 258, unlockedOnly: false },
  { key: 'octatetraene', name: '1,3,5,7-Octatetraene', N: 8, L_nm: 0.980, exp_nm: 304, unlockedOnly: false },
  { key: 'betacarotene', name: 'β-Carotene (R1)', N: 22, L_nm: 2.940, exp_nm: 497, unlockedOnly: true },
];

const BOX_PREFACTOR = (CONSTANTS.h * CONSTANTS.h) / (8 * CONSTANTS.m_e);
const E1_MAX = BOX_PREFACTOR / (0.40e-9 ** 2);
const E1_MIN = BOX_PREFACTOR / (3.50e-9 ** 2);

interface Tab1DPolyenesProps {
  ue03Unlocked: boolean;
}

export function Tab1DPolyenes({ ue03Unlocked }: Tab1DPolyenesProps) {
  const [N, setN] = useState<number>(6);
  const [L_nm, setLnm] = useState<number>(0.73);
  const [activeKey, setActiveKey] = useState<PolyenePreset['key'] | null>('hexatriene');
  const [critiqueOpen, setCritiqueOpen] = useState<boolean>(false);

  // If UE 03 lock is re-enabled while β-carotene is selected, revert to guided preset G1
  useEffect(() => {
    if (!ue03Unlocked && activeKey === 'betacarotene') {
      setActiveKey('hexatriene');
      setN(6);
      setLnm(0.73);
    }
  }, [ue03Unlocked, activeKey]);

  const result = compute1DBox(N, L_nm);
  const activePreset = activeKey ? POLYENE_PRESETS.find((p) => p.key === activeKey) ?? null : null;
  const spectral = getSpectralRegion(result.lambda_nm);

  const qPct = Math.min(100, Math.max(8, (result.quantumFactor / 25) * 100));
  const e1Pct = Math.min(
    100,
    Math.max(
      4,
      ((Math.log10(result.E1_J) - Math.log10(E1_MIN)) / (Math.log10(E1_MAX) - Math.log10(E1_MIN))) * 100
    )
  );

  const selectPreset = (preset: PolyenePreset) => {
    setActiveKey(preset.key);
    setN(preset.N);
    setLnm(preset.L_nm);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Intro & Controls Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">Module 1 &middot; Calculation Anatomy for G1 &amp; R1</p>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 mt-0.5">
              1D Particle in a Box &amp; Conjugated Polyenes
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Polyene presets">
            {POLYENE_PRESETS.filter((p) => !p.unlockedOnly || ue03Unlocked).map((preset) => {
              const isActive = activeKey === preset.key;
              const isUnlockedPreset = preset.unlockedOnly;
              const cls = isActive
                ? isUnlockedPreset
                  ? 'border-amber-600 bg-amber-100 text-amber-950 font-semibold'
                  : 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                : isUnlockedPreset
                  ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 font-medium'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-medium';
              return (
                <button
                  key={preset.key}
                  id={preset.key === 'betacarotene' ? 'preset-beta-carotene' : undefined}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  className={`px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs border transition-colors whitespace-nowrap ${cls}`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <label htmlFor="slider-n" className="text-sm font-semibold text-slate-800">
                Delocalized &pi;-electrons (<em>N</em>)
              </label>
              <span className="font-mono text-sm font-semibold text-indigo-700">
                <span id="val-n">{N}</span> electrons &middot; <span id="val-pairs">{result.nHomo}</span> pairs
              </span>
            </div>
            <input
              id="slider-n"
              type="range"
              min={2}
              max={24}
              step={2}
              value={N}
              onChange={(e) => {
                setN(parseInt(e.target.value, 10));
                setActiveKey(null);
              }}
              className="w-full"
            />
            <div className="flex justify-between font-mono text-[11px] text-slate-400 mt-1.5">
              <span>N = 2</span>
              <span>N = 8</span>
              <span>N = 16</span>
              <span>N = 24</span>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <label htmlFor="slider-l" className="text-sm font-semibold text-slate-800">
                Effective box length (<em>L</em>)
              </label>
              <span className="font-mono text-sm font-semibold text-indigo-700">
                <span id="val-l-nm">{L_nm.toFixed(3)}</span> nm{' '}
                <span className="text-slate-400 font-normal">
                  (= <SciNum value={result.L_m} /> m)
                </span>
              </span>
            </div>
            <input
              id="slider-l"
              type="range"
              min={0.4}
              max={3.5}
              step={0.01}
              value={L_nm}
              onChange={(e) => {
                setLnm(parseFloat(e.target.value));
                setActiveKey(null);
              }}
              className="w-full"
            />
            <div className="flex justify-between font-mono text-[11px] text-slate-400 mt-1.5">
              <span>0.40 nm</span>
              <span>1.50 nm</span>
              <span>2.50 nm</span>
              <span>3.50 nm</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left 7 cols: Energy Ladder & Standing Waves */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">Energy Ladder &amp; Standing Waves</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Quantized levels <MathFormula tex="E_n = n^2 \cdot \frac{h^2}{8 m_e L^2}" /> with{' '}
                <MathFormula tex="\psi_n(x) \propto \sin\!\left(\frac{n\pi x}{L}\right)" />
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500">
              {result.nHomo > 5
                ? `Zoomed window (n = 1, …, ${result.nHomo - 1}–${result.nLumo + 1})`
                : `Full ladder (n = 1 … ${result.nLumo + 1})`}
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 overflow-hidden">
            <Ladder1DSVG nHomo={result.nHomo} nLumo={result.nLumo} deltaE_J={result.deltaE_J} />
          </div>

          <div className="rounded-lg bg-amber-50/80 border border-amber-200 px-4 py-3 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              <strong className="font-semibold">Key distinction:</strong> the electron&rsquo;s standing wave inside the
              box is <strong>NOT</strong> the absorbed photon. The standing wave sets the quantized electron energies{' '}
              <MathFormula tex="E_n" />; the absorbed photon carries the energy difference{' '}
              <MathFormula tex="\Delta E = E_{\text{LUMO}} - E_{\text{HOMO}}" /> with wavelength{' '}
              <MathFormula tex="\lambda = hc/\Delta E" />.
            </p>
          </div>
        </div>

        {/* Right 5 cols: 3-Step Calculation Anatomy */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">3-Step Calculation Anatomy</h3>
            <p className="text-xs text-slate-500 mt-0.5">Follow this sequence on paper before touching a calculator</p>
          </div>

          {/* Step 1 */}
          <div className="pb-4 border-b border-slate-100 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-700">Step 1 &middot; Occupancy &amp; Frontier Levels</span>
              <span className="text-xs text-slate-500">
                2 e<sup>&minus;</sup> per level
              </span>
            </div>
            <div className="text-xs text-slate-600">
              <MathFormula tex="n_{\text{HOMO}} = \frac{N}{2}, \quad n_{\text{LUMO}} = n_{\text{HOMO}} + 1" />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs">
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-2">
                <div className="text-[11px] text-slate-500 font-sans">
                  n<sub>HOMO</sub>
                </div>
                <div id="step1-homo" className="text-sm font-semibold text-slate-900 mt-0.5">
                  {result.nHomo}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-2">
                <div className="text-[11px] text-slate-500 font-sans">
                  n<sub>LUMO</sub>
                </div>
                <div id="step1-lumo" className="text-sm font-semibold text-indigo-700 mt-0.5">
                  {result.nLumo}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-2">
                <div className="text-[11px] text-slate-500 font-sans">
                  n<sub>L</sub>
                  <sup>2</sup> &minus; n<sub>H</sub>
                  <sup>2</sup>
                </div>
                <div id="step1-qfactor" className="text-sm font-semibold text-indigo-700 mt-0.5">
                  {result.quantumFactor}
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="pb-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-700">Step 2 &middot; Energy Gap &amp; Competing Scaling</span>
              <span className="font-mono text-xs text-slate-500">
                &Delta;E = (2n<sub>H</sub>+1) &middot; E<sub>1</sub>
              </span>
            </div>
            <div className="text-xs text-slate-600">
              <MathFormula tex="\Delta E = \bigl(n_{\text{LUMO}}^2 - n_{\text{HOMO}}^2\bigr) \cdot \frac{h^2}{8 m_e L^2}" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-slate-700">Quantum factor</span>
                  <span className="font-mono text-[11px] text-indigo-600">∝ N</span>
                </div>
                <div className="font-mono text-sm font-bold text-indigo-700">
                  {result.quantumFactor} (= {result.nLumo}² &minus; {result.nHomo}²)
                </div>
                <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${qPct.toFixed(1)}%` }} />
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Grows <strong>linearly</strong> as <MathFormula tex="2n_{\text{HOMO}}+1" />
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Confinement E<sub>1</sub>
                  </span>
                  <span className="font-mono text-[11px] text-amber-700">
                    ∝ 1/L<sup>2</sup>
                  </span>
                </div>
                <div className="font-mono text-sm font-bold text-amber-700">
                  <SciNum value={result.E1_J} unit="J" />
                </div>
                <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${e1Pct.toFixed(1)}%` }} />
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Drops <strong>quadratically</strong> as <MathFormula tex="1/L^2" />
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Because <MathFormula tex="1/L^2" /> drops quadratically while <MathFormula tex="2n_{\text{HOMO}}+1" />{' '}
              grows only linearly, longer conjugated chains have a smaller gap <MathFormula tex="\Delta E" /> and absorb
              at longer wavelengths <MathFormula tex="\lambda" />.
            </p>
          </div>

          {/* Step 3 */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-700">Step 3 &middot; Photon Conversion</span>
              <span className="font-mono text-xs font-semibold" style={{ color: spectral.color }}>
                {spectral.label}
              </span>
            </div>
            <div className="text-xs text-slate-600">
              <MathFormula tex="\lambda = \frac{h c}{\Delta E}" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2.5">
                <div className="text-[11px] text-slate-500">&Delta;E (Joules)</div>
                <div id="step3-de-j" className="font-mono text-sm font-bold text-slate-900 mt-0.5">
                  <SciNum value={result.deltaE_J} unit="J" />
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2.5">
                <div className="text-[11px] text-slate-500">&Delta;E (eV)</div>
                <div id="step3-de-ev" className="font-mono text-sm font-bold text-slate-900 mt-0.5">
                  {result.deltaE_eV.toFixed(2)} eV
                </div>
              </div>
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg px-3 py-2.5">
                <div className="text-[11px] text-indigo-700 font-medium">Model &lambda;</div>
                <div id="step3-lambda" className="font-mono text-base font-bold text-indigo-800 mt-0.5">
                  {Math.round(result.lambda_nm)} nm
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* UV–Visible–Near-IR Spectrum Strip & Collapsible Model Critique */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              UV &ndash; Visible &ndash; Near-IR Spectrum Strip (150 &ndash; 1400 nm)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparing the 1D free-electron box prediction against experimental absorption
            </p>
          </div>
          <div className="font-mono text-xs text-slate-700">
            {activePreset ? (
              <>
                Model: <strong className="text-indigo-700">{Math.round(result.lambda_nm)} nm</strong> &middot; Exp. (
                {activePreset.name}): <strong className="text-emerald-700">{activePreset.exp_nm} nm</strong> (
                {Math.round(result.lambda_nm) - activePreset.exp_nm >= 0 ? '+' : '−'}
                {Math.abs(Math.round(result.lambda_nm) - activePreset.exp_nm)} nm)
              </>
            ) : (
              <>
                Custom parameters &middot; Model prediction:{' '}
                <strong className="text-indigo-700">{Math.round(result.lambda_nm)} nm</strong>
              </>
            )}
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 overflow-x-auto">
          <SpectrumStripSVG modelNm={result.lambda_nm} preset={activePreset} />
        </div>

        {/* Collapsible Model Critique */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <button
            id="critique-toggle-btn"
            type="button"
            aria-expanded={critiqueOpen}
            aria-controls="critique-panel"
            onClick={() => setCritiqueOpen((prev) => !prev)}
            className="w-full min-h-[44px] flex items-center justify-between gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100/80 transition-colors text-left"
          >
            <span className="text-sm font-semibold text-slate-800">
              Model Critique: Why does the 1D box overshoot for long polyenes?
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${critiqueOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {critiqueOpen && (
            <div id="critique-panel" className="p-4 sm:p-5 bg-white border-t border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
                  <svg
                    viewBox="0 0 460 165"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Comparison of flat potential box versus periodic potential from bond-length alternation"
                  >
                    <text x="110" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e293b">
                      1D Box: Flat Floor (V = 0)
                    </text>
                    <line x1="25" y1="32" x2="25" y2="112" stroke="#334155" strokeWidth="2.5" />
                    <line x1="195" y1="32" x2="195" y2="112" stroke="#334155" strokeWidth="2.5" />
                    <line x1="25" y1="112" x2="195" y2="112" stroke="#4f46e5" strokeWidth="2.5" />
                    <g fill="#475569">
                      <circle cx="48" cy="128" r="3" />
                      <circle cx="79" cy="128" r="3" />
                      <circle cx="110" cy="128" r="3" />
                      <circle cx="141" cy="128" r="3" />
                      <circle cx="172" cy="128" r="3" />
                      <line x1="48" y1="128" x2="172" y2="128" stroke="#94a3b8" strokeWidth="1.5" />
                    </g>
                    <text x="110" y="148" textAnchor="middle" fontSize="10" fill="#475569">
                      Uniform potential → ΔE → 0 as N grows
                    </text>
                    <line x1="60" y1="62" x2="160" y2="62" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="3 2" />
                    <line x1="60" y1="74" x2="160" y2="74" stroke="#4f46e5" strokeWidth="2" />
                    <text x="110" y="55" textAnchor="middle" fontSize="9.5" fill="#4338ca" fontWeight="600">
                      Tiny ΔE (Near-IR overshoot)
                    </text>

                    <line x1="230" y1="12" x2="230" y2="155" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4 3" />

                    <text x="348" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e293b">
                      Real Polyene: Bond Alternation
                    </text>
                    <line x1="262" y1="32" x2="262" y2="112" stroke="#334155" strokeWidth="2.5" />
                    <line x1="434" y1="32" x2="434" y2="112" stroke="#334155" strokeWidth="2.5" />
                    <path
                      d="M 262 112 Q 280 94 296 112 T 330 112 T 364 112 T 398 112 T 434 112"
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="2.5"
                    />
                    <g stroke="#334155">
                      <line x1="278" y1="126" x2="298" y2="126" strokeWidth="1.6" />
                      <line x1="278" y1="130" x2="298" y2="130" strokeWidth="1.6" />
                      <line x1="298" y1="128" x2="328" y2="128" strokeWidth="1.3" stroke="#94a3b8" />
                      <line x1="328" y1="126" x2="348" y2="126" strokeWidth="1.6" />
                      <line x1="328" y1="130" x2="348" y2="130" strokeWidth="1.6" />
                      <line x1="348" y1="128" x2="378" y2="128" strokeWidth="1.3" stroke="#94a3b8" />
                      <line x1="378" y1="126" x2="398" y2="126" strokeWidth="1.6" />
                      <line x1="378" y1="130" x2="398" y2="130" strokeWidth="1.6" />
                    </g>
                    <text x="348" y="148" textAnchor="middle" fontSize="10" fill="#475569">
                      C=C vs. C–C opens a finite band gap
                    </text>
                    <line x1="295" y1="48" x2="400" y2="48" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 2" />
                    <line x1="295" y1="84" x2="400" y2="84" stroke="#b45309" strokeWidth="2" />
                    <line x1="348" y1="81" x2="348" y2="52" stroke="#d97706" strokeWidth="1.5" />
                    <polygon points="348,49 344.5,56 351.5,56" fill="#d97706" />
                    <text x="348" y="42" textAnchor="middle" fontSize="9.5" fill="#b45309" fontWeight="600">
                      Wider real ΔE (Visible)
                    </text>
                  </svg>
                </div>

                <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                  <p>
                    For short chains like <strong>1,3,5-hexatriene</strong> (<MathFormula tex="N=6" />), the simple 1D
                    box hits remarkably close (<MathFormula tex="251\,\mathrm{nm}" /> vs.{' '}
                    <MathFormula tex="258\,\mathrm{nm}" /> experimental).
                  </p>
                  <p>
                    For long chains like <strong>&beta;-carotene</strong> (<MathFormula tex="N=22" />), the flat-floor
                    model predicts <MathFormula tex="\lambda \approx 1239\,\mathrm{nm}" /> (Near-IR), whereas real
                    &beta;-carotene absorbs blue-green light at <strong>497 nm</strong> (making carrots orange).
                  </p>
                  <p className="text-xs text-slate-600">
                    <strong>Physical cause:</strong> Real polyenes exhibit <strong>bond-length alternation</strong>{' '}
                    (shorter <MathFormula tex="\text{C=C}" /> double bonds and longer <MathFormula tex="\text{C–C}" />{' '}
                    single bonds). This creates a periodic potential along the chain that pushes occupied{' '}
                    <MathFormula tex="\pi" /> states down and unoccupied <MathFormula tex="\pi^*" /> states up,
                    maintaining a finite HOMO&ndash;LUMO gap even in very long chains.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Ladder1DSVG({ nHomo, nLumo, deltaE_J }: { nHomo: number; nLumo: number; deltaE_J: number }) {
  const leftWall = 84;
  const rightWall = 492;
  const boxW = rightWall - leftWall;
  const topY = 30;
  const botY = 328;
  const isCompact = nHomo > 5;

  const levels = !isCompact
    ? Array.from({ length: nLumo + 1 }, (_, i) => ({ n: i + 1, occupied: i + 1 <= nHomo }))
    : [
        { n: 1, occupied: true },
        { n: nHomo - 1, occupied: true },
        { n: nHomo, occupied: true },
        { n: nLumo, occupied: false },
        { n: nLumo + 1, occupied: false },
      ];

  const yMap = new Map<number, number>();
  if (!isCompact) {
    const maxSq = (nLumo + 1) ** 2;
    const rawYs = levels.map((lv) => botY - 14 - ((lv.n * lv.n) / maxSq) * (botY - topY - 40));
    const minGap = Math.min(54, (botY - topY - 40) / Math.max(1, levels.length - 1));
    const adjYs = [...rawYs];
    for (let i = 1; i < adjYs.length; i++) {
      if (adjYs[i - 1] - adjYs[i] < minGap) {
        adjYs[i] = adjYs[i - 1] - minGap;
      }
    }
    const hi = adjYs[adjYs.length - 1];
    const lo = adjYs[0];
    const targetTop = topY + 24;
    const targetBot = botY - 20;
    levels.forEach((lv, i) => {
      const frac = lo === hi ? 0.5 : (lo - adjYs[i]) / (lo - hi);
      yMap.set(lv.n, targetBot - frac * (targetBot - targetTop));
    });
  } else {
    yMap.set(1, botY - 22);
    const zoomLevels = [nHomo - 1, nHomo, nLumo, nLumo + 1];
    const eMin = (nHomo - 1) ** 2;
    const eMax = (nLumo + 1) ** 2;
    const zBot = botY - 102;
    const zTop = topY + 26;
    zoomLevels.forEach((n) => {
      const frac = (n * n - eMin) / (eMax - eMin);
      yMap.set(n, zBot - frac * (zBot - zTop));
    });
  }

  const amp = isCompact ? 15 : 14;
  const yHomo = yMap.get(nHomo) ?? 180;
  const yLumo = yMap.get(nLumo) ?? 120;
  const arrowX = leftWall + boxW * 0.5;
  const midY = (yHomo + yLumo) / 2;

  return (
    <svg
      data-testid="svg-1d-ladder"
      viewBox="0 0 640 366"
      className="w-full h-auto block"
      role="img"
      aria-label="1D box quantized energy ladder with sinusoidal standing waves and HOMO to LUMO transition"
    >
      <rect x={leftWall} y={topY - 10} width={boxW} height={botY - topY + 10} fill="#ffffff" />
      <line x1={leftWall} y1={topY - 12} x2={leftWall} y2={botY} stroke="#1e293b" strokeWidth="3" />
      <line x1={rightWall} y1={topY - 12} x2={rightWall} y2={botY} stroke="#1e293b" strokeWidth="3" />
      <line x1={leftWall} y1={botY} x2={rightWall} y2={botY} stroke="#1e293b" strokeWidth="3" />

      <text x={leftWall} y={botY + 20} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#475569">
        x = 0
      </text>
      <text x={rightWall} y={botY + 20} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#475569">
        x = L
      </text>
      <text x={(leftWall + rightWall) / 2} y={botY + 22} textAnchor="middle" fontSize="11" fill="#64748b">
        Potential well: V = 0 inside, V = ∞ at walls
      </text>
      <text
        x="20"
        y={(topY + botY) / 2}
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="600"
        fill="#475569"
        transform={`rotate(-90 20 ${(topY + botY) / 2})`}
      >
        Energy Eₙ ∝ n²
      </text>

      {isCompact && (
        <g>
          {(() => {
            const breakY = ((yMap.get(1) ?? botY - 22) + (yMap.get(nHomo - 1) ?? botY - 102)) / 2;
            return (
              <>
                <line
                  x1={leftWall + 14}
                  y1={breakY}
                  x2={rightWall - 14}
                  y2={breakY}
                  stroke="#cbd5e1"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <rect
                  x={(leftWall + rightWall) / 2 - 96}
                  y={breakY - 11}
                  width="192"
                  height="22"
                  rx="4"
                  fill="#f8fafc"
                  stroke="#e2e8f0"
                />
                <text
                  x={(leftWall + rightWall) / 2}
                  y={breakY + 4}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#64748b"
                >
                  ⋮ n = 2 … {nHomo - 2} (filled pairs)
                </text>
              </>
            );
          })()}
        </g>
      )}

      {levels.map((lv) => {
        const y = yMap.get(lv.n) ?? 150;
        const isHomo = lv.n === nHomo;
        const isLumo = lv.n === nLumo;
        const rungColor = isHomo ? '#4f46e5' : isLumo ? '#d97706' : lv.occupied ? '#64748b' : '#cbd5e1';
        const waveColor = isHomo ? '#4f46e5' : isLumo ? '#d97706' : lv.occupied ? '#94a3b8' : '#cbd5e1';
        const fillShade = isHomo
          ? 'rgba(79,70,229,0.10)'
          : isLumo
            ? 'rgba(217,119,6,0.09)'
            : 'rgba(148,163,184,0.08)';

        const samples = Math.min(240, Math.max(90, lv.n * 22));
        let dWave = `M ${leftWall} ${y.toFixed(1)}`;
        for (let i = 1; i <= samples; i++) {
          const frac = i / samples;
          const px = leftWall + frac * boxW;
          const py = y - amp * Math.sin(lv.n * Math.PI * frac);
          dWave += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
        }
        const dClosed = `${dWave} L ${rightWall} ${y.toFixed(1)} Z`;
        const sx = rightWall + 14;

        return (
          <g key={lv.n}>
            <path d={dClosed} fill={fillShade} />
            <line
              x1={leftWall}
              y1={y}
              x2={rightWall}
              y2={y}
              stroke={rungColor}
              strokeWidth={isHomo || isLumo ? 1.8 : 1.1}
              strokeDasharray={lv.occupied ? undefined : '5 3'}
            />
            <path d={dWave} fill="none" stroke={waveColor} strokeWidth={isHomo || isLumo ? 2.1 : 1.4} />
            <text
              x={leftWall - 10}
              y={y + 4}
              textAnchor="end"
              fontSize="11.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={isHomo || isLumo ? '700' : '500'}
              fill={isHomo ? '#4338ca' : isLumo ? '#b45309' : '#475569'}
            >
              n={lv.n}
            </text>

            {lv.occupied && (
              <g stroke={isHomo ? '#4338ca' : '#334155'} strokeWidth="1.6" strokeLinecap="round" fill="none">
                <line x1={sx} y1={y + 7} x2={sx} y2={y - 8} />
                <polyline points={`${sx - 3.5},${y - 3.5} ${sx},${y - 8.5} ${sx + 3.5},${y - 3.5}`} />
                <line x1={sx + 10} y1={y - 8} x2={sx + 10} y2={y + 7} />
                <polyline points={`${sx + 6.5},${y + 2.5} ${sx + 10},${y + 7.5} ${sx + 13.5},${y + 2.5}`} />
              </g>
            )}

            {isHomo ? (
              <text x={rightWall + 34} y={y + 4} fontSize="11" fontWeight="700" fill="#4338ca">
                HOMO ({lv.n * lv.n} E₁)
              </text>
            ) : isLumo ? (
              <text x={rightWall + 34} y={y + 4} fontSize="11" fontWeight="700" fill="#b45309">
                LUMO ({lv.n * lv.n} E₁)
              </text>
            ) : (
              <text x={rightWall + 34} y={y + 4} fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#94a3b8">
                {lv.n * lv.n} E₁
              </text>
            )}
          </g>
        );
      })}

      {/* HOMO -> LUMO Transition Arrow */}
      <g>
        <line x1={arrowX} y1={yHomo - 3} x2={arrowX} y2={yLumo + 8} stroke="#4f46e5" strokeWidth="2.6" />
        <polygon points={`${arrowX},${yLumo + 2} ${arrowX - 5.5},${yLumo + 12} ${arrowX + 5.5},${yLumo + 12}`} fill="#4f46e5" />
        <rect x={arrowX + 12} y={midY - 19} width="150" height="38" rx="6" fill="#eef2ff" stroke="#c7d2fe" strokeWidth="1.2" />
        <text x={arrowX + 22} y={midY - 4} fontSize="10.5" fontWeight="700" fill="#3730a3">
          HOMO → LUMO
        </text>
        <text x={arrowX + 22} y={midY + 11} fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#4338ca">
          ΔE = {fmtSciUnicode(deltaE_J, 2)} J
        </text>
      </g>
    </svg>
  );
}

function SpectrumStripSVG({ modelNm, preset }: { modelNm: number; preset: PolyenePreset | null }) {
  const W = 960;
  const padL = 36;
  const padR = 36;
  const barW = W - padL - padR;
  const barY = 48;
  const barH = 30;
  const minNm = 150;
  const maxNm = 1400;

  const xForNm = (nm: number) => {
    const clamped = Math.max(minNm, Math.min(maxNm, nm));
    return padL + ((clamped - minNm) / (maxNm - minNm)) * barW;
  };

  const x380 = xForNm(380);
  const x750 = xForNm(750);
  const mx = xForNm(modelNm);
  const modelAnchor = mx < 120 ? 'start' : mx > W - 120 ? 'end' : 'middle';
  const clampedNote = modelNm > maxNm ? ' (>1400)' : modelNm < minNm ? ' (<150)' : '';

  const ticks = [150, 250, 380, 500, 600, 750, 1000, 1200, 1400];

  return (
    <svg
      data-testid="svg-spectrum"
      viewBox="0 0 960 128"
      className="w-full min-w-[540px] h-auto block"
      role="img"
      aria-label="UV, Visible, and Near-IR spectrum from 150 nm to 1400 nm comparing model prediction and experimental wavelength"
    >
      <defs>
        <linearGradient id="vis-rainbow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="14%" stopColor="#4338ca" />
          <stop offset="28%" stopColor="#2563eb" />
          <stop offset="44%" stopColor="#06b6d4" />
          <stop offset="56%" stopColor="#22c55e" />
          <stop offset="68%" stopColor="#eab308" />
          <stop offset="80%" stopColor="#f97316" />
          <stop offset="92%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
      </defs>

      <rect x={padL} y={barY} width={x380 - padL} height={barH} rx="4" fill="#e0e7ff" stroke="#c7d2fe" />
      <text x={(padL + x380) / 2} y={barY + 19} textAnchor="middle" fontSize="11" fontWeight="600" fill="#4338ca">
        UV (150–380 nm)
      </text>

      <rect x={x380} y={barY} width={x750 - x380} height={barH} fill="url(#vis-rainbow)" />
      <text x={(x380 + x750) / 2} y={barY + 19} textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
        Visible (380–750 nm)
      </text>

      <rect x={x750} y={barY} width={padL + barW - x750} height={barH} rx="4" fill="#fef3c7" stroke="#fde68a" />
      <text x={(x750 + padL + barW) / 2} y={barY + 19} textAnchor="middle" fontSize="11" fontWeight="600" fill="#92400e">
        Near-IR (750–1400 nm)
      </text>

      <rect x={padL} y={barY} width={barW} height={barH} rx="4" fill="none" stroke="#94a3b8" strokeWidth="1" />

      {ticks.map((t) => {
        const tx = xForNm(t);
        return (
          <g key={t}>
            <line x1={tx} y1={barY + barH} x2={tx} y2={barY + barH + 6} stroke="#64748b" strokeWidth="1.2" />
            <text x={tx} y={barY + barH + 18} textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#64748b">
              {t}
            </text>
          </g>
        );
      })}

      <g>
        <line x1={mx} y1={barY - 12} x2={mx} y2={barY + barH + 2} stroke="#4f46e5" strokeWidth="2.5" />
        <polygon points={`${mx},${barY - 2} ${mx - 5.5},${barY - 11} ${mx + 5.5},${barY - 11}`} fill="#4f46e5" />
        <text
          x={mx}
          y={barY - 19}
          textAnchor={modelAnchor}
          fontSize="11.5"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="700"
          fill="#3730a3"
        >
          1D Box: {Math.round(modelNm)} nm{clampedNote}
        </text>
      </g>

      {preset &&
        (() => {
          const ex = xForNm(preset.exp_nm);
          const expAnchor = ex < 130 ? 'start' : ex > W - 130 ? 'end' : 'middle';
          return (
            <g>
              <line x1={ex} y1={barY - 1} x2={ex} y2={barY + barH + 26} stroke="#059669" strokeWidth="2.4" strokeDasharray="3 2" />
              <polygon points={`${ex},${barY + barH + 2} ${ex - 5},${barY + barH + 11} ${ex + 5},${barY + barH + 11}`} fill="#059669" />
              <text
                x={ex}
                y={barY + barH + 39}
                textAnchor={expAnchor}
                fontSize="11.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
                fill="#047857"
              >
                Exp. ({preset.name}): {preset.exp_nm} nm
              </text>
            </g>
          );
        })()}
    </svg>
  );
}
