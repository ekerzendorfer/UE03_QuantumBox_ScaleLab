import React, { useEffect, useState } from 'react';
import { CONSTANTS, computeDeBroglie, computeHeisenberg } from '../physics/quantum';
import { SciNum, fmtSciUnicode, toSupUnicode } from '../physics/format';
import { MathFormula } from './MathFormula';

interface HeisPreset {
  key: 'electron' | 'dust' | 'tennis' | 'mosquito' | 'proton';
  name: string;
  m: number;
  dx: number;
  mNote: React.ReactNode;
  dxNote: React.ReactNode;
  unlockedOnly: boolean;
}

const HEIS_PRESETS: HeisPreset[] = [
  {
    key: 'electron',
    name: 'Electron in atom',
    m: CONSTANTS.m_e,
    dx: 1.0e-10,
    mNote: (
      <>
        Electron rest mass m<sub>e</sub>
      </>
    ),
    dxNote: (
      <>
        100 pm = 1.00 &times; 10<sup>&minus;10</sup> m
      </>
    ),
    unlockedOnly: false,
  },
  {
    key: 'dust',
    name: 'Fine dust grain',
    m: 1.0e-12,
    dx: 1.0e-6,
    mNote: (
      <>
        1.00 ng = 1.00 &times; 10<sup>&minus;12</sup> kg
      </>
    ),
    dxNote: (
      <>
        1.00 &mu;m = 1.00 &times; 10<sup>&minus;6</sup> m
      </>
    ),
    unlockedOnly: false,
  },
  {
    key: 'tennis',
    name: 'Tennis ball',
    m: 5.8e-2,
    dx: 1.0e-3,
    mNote: (
      <>
        58 g = 5.80 &times; 10<sup>&minus;2</sup> kg
      </>
    ),
    dxNote: (
      <>
        1.00 mm = 1.00 &times; 10<sup>&minus;3</sup> m
      </>
    ),
    unlockedOnly: false,
  },
  {
    key: 'mosquito',
    name: 'Mosquito (R2a)',
    m: 1.0e-6,
    dx: 1.0e-4,
    mNote: (
      <>
        1.00 mg = 1.00 &times; 10<sup>&minus;6</sup> kg
      </>
    ),
    dxNote: (
      <>
        0.100 mm = 1.00 &times; 10<sup>&minus;4</sup> m
      </>
    ),
    unlockedOnly: true,
  },
  {
    key: 'proton',
    name: 'Proton in nucleus (R2b)',
    m: CONSTANTS.m_p,
    dx: 3.0e-15,
    mNote: (
      <>
        Proton rest mass m<sub>p</sub>
      </>
    ),
    dxNote: (
      <>
        3.00 fm = 3.00 &times; 10<sup>&minus;15</sup> m
      </>
    ),
    unlockedOnly: true,
  },
];

interface Tab3ScalesTrapsProps {
  ue03Unlocked: boolean;
}

export function Tab3ScalesTraps({ ue03Unlocked }: Tab3ScalesTrapsProps) {
  // Section A: Heisenberg
  const [massKg, setMassKg] = useState<number>(CONSTANTS.m_e);
  const [dxM, setDxM] = useState<number>(1.0e-10);
  const [activeHeisKey, setActiveHeisKey] = useState<HeisPreset['key'] | null>('electron');

  // Section B: De Broglie
  const [voltageU, setVoltageU] = useState<number>(100);

  useEffect(() => {
    if (!ue03Unlocked && (activeHeisKey === 'mosquito' || activeHeisKey === 'proton')) {
      setActiveHeisKey('electron');
      setMassKg(CONSTANTS.m_e);
      setDxM(1.0e-10);
    }
  }, [ue03Unlocked, activeHeisKey]);

  const heis = computeHeisenberg(massKg, dxM);
  const activeHeisPreset = activeHeisKey ? HEIS_PRESETS.find((p) => p.key === activeHeisKey) ?? null : null;

  const logM = Math.log10(massKg);
  const logDx = Math.log10(dxM);

  const regime =
    heis.dvMin_ms >= CONSTANTS.c
      ? { text: 'Relativistic boundary — nonrelativistic formula breaks down', cls: 'text-rose-700' }
      : heis.dvMin_ms >= 1e3
        ? { text: 'Quantum regime — significant velocity uncertainty', cls: 'text-indigo-700' }
        : heis.dvMin_ms >= 1e-6
          ? { text: 'Mesoscopic regime — tiny but conceptually finite lower bound', cls: 'text-amber-700' }
          : { text: 'Macroscopic regime — applies universally, negligible at everyday scales', cls: 'text-emerald-700' };

  const db = computeDeBroglie(voltageU);
  const db100 = computeDeBroglie(100);

  const setClampedVoltage = (nextU: number) => {
    setVoltageU(Math.max(25, Math.min(1600, Math.round(nextU))));
  };

  const ratio = voltageU / 100;
  const sqrtRatio = Math.sqrt(ratio);

  const renderPercentC = (pct: number) => {
    if (pct >= 0.1) return `${pct.toFixed(1)}% of c`;
    if (pct >= 0.001) return `${pct.toFixed(3)}% of c`;
    return (
      <>
        <SciNum value={pct} decimals={1} />% of c
      </>
    );
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* SECTION A: HEISENBERG */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Section A &middot; Order-of-Magnitude &amp; SI Unit Trap (R2 &amp; H2 #3)
            </p>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 mt-0.5">
              Heisenberg Uncertainty Scale Compass
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Heisenberg object presets">
            {HEIS_PRESETS.filter((p) => !p.unlockedOnly || ue03Unlocked).map((preset) => {
              const isActive = activeHeisKey === preset.key;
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
                  id={
                    preset.key === 'mosquito'
                      ? 'preset-heis-mosquito'
                      : preset.key === 'proton'
                        ? 'preset-heis-proton'
                        : undefined
                  }
                  type="button"
                  onClick={() => {
                    setActiveHeisKey(preset.key);
                    setMassKg(preset.m);
                    setDxM(preset.dx);
                  }}
                  className={`px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs border transition-colors whitespace-nowrap ${cls}`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Log Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <label htmlFor="slider-heis-m" className="text-sm font-semibold text-slate-800">
                Particle mass <MathFormula tex="\log_{10}(m / \mathrm{kg})" />
              </label>
              <span className="font-mono text-sm font-semibold text-indigo-700">
                <SciNum value={massKg} unit="kg" />
              </span>
            </div>
            <input
              id="slider-heis-m"
              type="range"
              min={-31}
              max={0}
              step={0.01}
              value={Number(logM.toFixed(2))}
              onChange={(e) => {
                setMassKg(Math.pow(10, parseFloat(e.target.value)));
                setActiveHeisKey(null);
              }}
              className="w-full"
            />
            <div className="flex justify-between font-mono text-[11px] text-slate-400 mt-1">
              <span>
                10<sup>&minus;31</sup> kg
              </span>
              <span>
                10<sup>&minus;15</sup> kg
              </span>
              <span>
                10<sup>&minus;6</sup> kg
              </span>
              <span>1 kg</span>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <label htmlFor="slider-heis-dx" className="text-sm font-semibold text-slate-800">
                Position uncertainty <MathFormula tex="\log_{10}(\Delta x / \mathrm{m})" />
              </label>
              <span className="font-mono text-sm font-semibold text-indigo-700">
                <SciNum value={dxM} unit="m" />
              </span>
            </div>
            <input
              id="slider-heis-dx"
              type="range"
              min={-15}
              max={0}
              step={0.01}
              value={Number(logDx.toFixed(2))}
              onChange={(e) => {
                setDxM(Math.pow(10, parseFloat(e.target.value)));
                setActiveHeisKey(null);
              }}
              className="w-full"
            />
            <div className="flex justify-between font-mono text-[11px] text-slate-400 mt-1">
              <span>
                10<sup>&minus;15</sup> m (fm)
              </span>
              <span>
                10<sup>&minus;10</sup> m (Å)
              </span>
              <span>
                10<sup>&minus;5</sup> m
              </span>
              <span>1 m</span>
            </div>
          </div>
        </div>

        {/* SI Unit Conversion Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">SI Unit Conversion &amp; Denominator Audit</h3>
            <span className="text-xs text-slate-600">
              <MathFormula tex="\Delta v_{x,\min} = \frac{h}{4\pi\, m\, \Delta x}" />
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
            <div className="bg-white border border-slate-200/90 rounded-lg p-3">
              <div className="text-[11px] font-sans text-slate-500">1. Mass in SI (kg)</div>
              <div className="text-sm font-bold text-slate-900 mt-1">
                <SciNum value={massKg} unit="kg" />
              </div>
              <div className="text-[11px] font-sans text-slate-500 mt-0.5">
                {activeHeisPreset ? activeHeisPreset.mNote : `log₁₀(m/kg) = ${logM.toFixed(2)}`}
              </div>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-lg p-3">
              <div className="text-[11px] font-sans text-slate-500">2. Position in SI (m)</div>
              <div className="text-sm font-bold text-slate-900 mt-1">
                <SciNum value={dxM} unit="m" />
              </div>
              <div className="text-[11px] font-sans text-slate-500 mt-0.5">
                {activeHeisPreset ? activeHeisPreset.dxNote : `log₁₀(Δx/m) = ${logDx.toFixed(2)}`}
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3">
              <div className="text-[11px] font-sans font-semibold text-amber-800">
                3. Denominator 4&pi;m&Delta;x (not 2&pi;!)
              </div>
              <div className="text-sm font-bold text-amber-950 mt-1">
                <SciNum value={heis.denom} unit="kg·m" />
              </div>
              <div className="text-[11px] font-sans text-amber-800 mt-0.5">4&pi; ≈ 12.566</div>
            </div>

            <div className="bg-indigo-50/75 border border-indigo-200 rounded-lg p-3">
              <div className="text-[11px] font-sans font-semibold text-indigo-700">
                4. Lower bound &Delta;v<sub>x,min</sub>
              </div>
              <div id="heis-dv-min" className="text-sm font-bold text-indigo-900 mt-1">
                <SciNum
                  value={heis.dvMin_ms}
                  unit={
                    <>
                      m s<sup>&minus;1</sup>
                    </>
                  }
                />
              </div>
              <div id="heis-pct-c" className="text-[11px] font-mono font-semibold text-indigo-700 mt-0.5">
                {renderPercentC(heis.percentOfC)}
              </div>
            </div>
          </div>
        </div>

        {/* Logarithmic Velocity Bar */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Logarithmic Velocity Lower-Bound Scale (<MathFormula tex="10^{-30}" /> to{' '}
              <MathFormula tex="3\times 10^{8}\,\mathrm{m\,s^{-1}}" />)
            </h3>
            <span className={`font-mono text-xs font-semibold ${regime.cls}`}>{regime.text}</span>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 overflow-x-auto">
            <HeisenbergBarSVG dvMin={heis.dvMin_ms} />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Universal law:</strong> Heisenberg&rsquo;s uncertainty principle applies at <em>every</em> scale
            &mdash; from nucleons to tennis balls. Macroscopic objects do not &ldquo;violate&rdquo; quantum mechanics;
            their minimum velocity spread <MathFormula tex="\Delta v_{x,\min}" /> is simply far too small to observe.
          </p>
        </div>
      </div>

      {/* SECTION B: DE BROGLIE */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Section B &middot; Square-Root Scaling Trap (G2 Opt. &amp; H2 #4)
            </p>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 mt-0.5">
              De Broglie Electron Wavelength vs. Accelerating Voltage
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quick voltage scaling controls">
            <button
              id="btn-u-div4"
              type="button"
              onClick={() => setClampedVoltage(voltageU / 4)}
              className="px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              U &divide; 4
            </button>
            <button
              id="btn-u-reset"
              type="button"
              onClick={() => setClampedVoltage(100)}
              className="px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors whitespace-nowrap"
            >
              Anchor 100 V
            </button>
            <button
              id="btn-u-mul2"
              type="button"
              onClick={() => setClampedVoltage(voltageU * 2)}
              className="px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              U &times; 2
            </button>
            <button
              id="btn-u-mul4"
              type="button"
              onClick={() => setClampedVoltage(voltageU * 4)}
              className="px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              U &times; 4
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label htmlFor="slider-u" className="text-sm font-semibold text-slate-800">
                  Accelerating voltage <em>U</em>
                </label>
                <span className="font-mono text-base font-bold text-indigo-700">{voltageU} V</span>
              </div>
              <input
                id="slider-u"
                type="range"
                min={25}
                max={1600}
                step={1}
                value={voltageU}
                onChange={(e) => setVoltageU(parseInt(e.target.value, 10))}
                className="w-full"
              />
              <div className="flex justify-between font-mono text-[11px] text-slate-400 mt-1">
                <span>25 V</span>
                <span>100 V</span>
                <span>400 V</span>
                <span>900 V</span>
                <span>1600 V</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 space-y-2">
              <div>
                <MathFormula tex="\lambda = \frac{h}{p} = \frac{h}{\sqrt{2 m_e e U}} \propto U^{-1/2}" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1 font-mono">
                <div className="bg-white border border-slate-200/80 rounded-md px-2.5 py-2">
                  <div className="text-[11px] font-sans text-slate-500">
                    True &lambda; (U<sup>&minus;1/2</sup>)
                  </div>
                  <div id="val-db-true" className="text-sm font-bold text-indigo-700 mt-0.5">
                    {db.lambda_pm.toFixed(1)} pm
                  </div>
                </div>
                <div className="bg-white border border-rose-200/80 rounded-md px-2.5 py-2">
                  <div className="text-[11px] font-sans text-rose-700">
                    Trap &lambda; (U<sup>&minus;1</sup>)
                  </div>
                  <div id="val-db-trap" className="text-sm font-bold text-rose-600 mt-0.5">
                    {db.misconceptionLambda_pm.toFixed(1)} pm
                  </div>
                </div>
              </div>
            </div>

            <div
              id="db-chain-banner"
              className="rounded-lg bg-indigo-50/80 border border-indigo-200 px-4 py-3 text-xs sm:text-sm text-indigo-950 leading-relaxed"
            >
              {voltageU === 100 ? (
                <>
                  Anchor at <strong>U = 100 V</strong>: E<sub>kin</sub> = 100 eV, momentum p = 5.40 &times; 10
                  <sup>&minus;24</sup> kg&middot;m&middot;s<sup>&minus;1</sup>, so &lambda; ={' '}
                  <strong>{db.lambda_pm.toFixed(1)} pm</strong>. Click <strong>U &times; 4</strong> to compare U
                  <sup>&minus;1/2</sup> vs. U<sup>&minus;1</sup>!
                </>
              ) : voltageU === 400 ? (
                <>
                  At <strong>U = 400 V (4&times;)</strong>: E<sub>kin</sub> is <strong>4&times;</strong>, momentum{' '}
                  <em>p</em> is <strong>2&times;</strong>, so &lambda; is{' '}
                  <strong>1/2 ({db.lambda_pm.toFixed(1)} pm)</strong>, <strong>NOT</strong> 1/4 (
                  {db.misconceptionLambda_pm.toFixed(1)} pm)!
                </>
              ) : voltageU === 25 ? (
                <>
                  At <strong>U = 25 V (1/4&times;)</strong>: E<sub>kin</sub> is <strong>1/4&times;</strong>, momentum{' '}
                  <em>p</em> is <strong>1/2&times;</strong>, so &lambda; is{' '}
                  <strong>2&times; ({db.lambda_pm.toFixed(1)} pm)</strong>, <strong>NOT</strong> 4&times; (
                  {db.misconceptionLambda_pm.toFixed(1)} pm)!
                </>
              ) : (
                <>
                  At{' '}
                  <strong>
                    U = {voltageU} V ({ratio >= 1 ? `${ratio.toFixed(2).replace(/\.00$/, '')}×` : `1/${(1 / ratio).toFixed(2).replace(/\.00$/, '')}×`} of 100 V)
                  </strong>
                  : E<sub>kin</sub> scales by <strong>{ratio.toFixed(2).replace(/\.00$/, '')}&times;</strong>, momentum{' '}
                  <em>p</em> scales by <strong>{sqrtRatio.toFixed(2).replace(/\.00$/, '')}&times;</strong>, so &lambda;
                  is <strong>{db.lambda_pm.toFixed(1)} pm</strong>, <strong>NOT</strong>{' '}
                  {db.misconceptionLambda_pm.toFixed(1)} pm!
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <DeBroglieSVG U={voltageU} lam100={db100.lambda_pm} lamTrue={db.lambda_pm} lamTrap={db.misconceptionLambda_pm} />
          </div>
        </div>
      </div>
    </div>
  );
}

function HeisenbergBarSVG({ dvMin }: { dvMin: number }) {
  const W = 960;
  const padL = 42;
  const padR = 42;
  const barW = W - padL - padR;
  const barY = 48;
  const barH = 32;
  const minLog = -30;
  const maxLog = Math.log10(CONSTANTS.c);

  const xForLog = (lv: number) => {
    const clamped = Math.max(minLog, Math.min(maxLog, lv));
    return padL + ((clamped - minLog) / (maxLog - minLog)) * barW;
  };

  const logDv = Math.log10(dvMin);
  const mx = xForLog(logDv);
  const allowedW = Math.max(0, padL + barW - mx);
  const logTicks = [-30, -24, -18, -12, -6, 0, 4];
  const xc = xForLog(maxLog);
  const pinAnchor = mx < 150 ? 'start' : mx > W - 150 ? 'end' : 'middle';
  const overflowTag = logDv > maxLog ? ' (> c!)' : logDv < minLog ? ' (< 10⁻³⁰)' : '';

  return (
    <svg
      data-testid="svg-heis-bar"
      viewBox="0 0 960 132"
      className="w-full min-w-[540px] h-auto block"
      role="img"
      aria-label="Logarithmic velocity uncertainty scale highlighting allowed region above minimum velocity uncertainty"
    >
      <rect x={padL} y={barY} width={mx - padL} height={barH} rx="4" fill="#f1f5f9" stroke="#cbd5e1" />
      {mx - padL > 130 && (
        <text x={(padL + mx) / 2} y={barY + 20} textAnchor="middle" fontSize="10.5" fill="#64748b">
          Forbidden (Δvₓ &lt; Δvₓ,min)
        </text>
      )}

      <rect x={mx} y={barY} width={allowedW} height={barH} rx="4" fill="#d1fae5" stroke="#6ee7b7" />
      {allowedW > 290 ? (
        <text x={mx + allowedW / 2} y={barY + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">
          Allowed region (Δvₓ ≥ Δvₓ,min) — lower bound, not a predicted velocity
        </text>
      ) : allowedW > 95 ? (
        <text x={mx + allowedW / 2} y={barY + 20} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065f46">
          Allowed (Δvₓ ≥ min)
        </text>
      ) : (
        <text x={padL + barW} y={barY + barH + 38} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#065f46">
          Allowed region (Δvₓ ≥ Δvₓ,min) — lower bound, not a predicted velocity
        </text>
      )}

      <rect x={padL} y={barY} width={barW} height={barH} rx="4" fill="none" stroke="#94a3b8" strokeWidth="1" />

      {logTicks.map((lt) => {
        const tx = xForLog(lt);
        const label = lt === 0 ? '1' : `10${toSupUnicode(lt)}`;
        return (
          <g key={lt}>
            <line x1={tx} y1={barY + barH} x2={tx} y2={barY + barH + 6} stroke="#64748b" strokeWidth="1.2" />
            <text x={tx} y={barY + barH + 19} textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#64748b">
              {label}
            </text>
          </g>
        );
      })}

      <line x1={xc} y1={barY - 4} x2={xc} y2={barY + barH + 6} stroke="#b45309" strokeWidth="1.6" />
      <text x={xc} y={barY + barH + 19} textAnchor="end" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700" fill="#b45309">
        c = 3×10⁸ m/s
      </text>

      <line x1={mx} y1={barY - 12} x2={mx} y2={barY + barH + 3} stroke="#4f46e5" strokeWidth="2.6" />
      <polygon points={`${mx},${barY - 1} ${mx - 5.5},${barY - 11} ${mx + 5.5},${barY - 11}`} fill="#4f46e5" />
      <text
        x={mx}
        y={barY - 19}
        textAnchor={pinAnchor}
        fontSize="12"
        fontFamily="IBM Plex Mono, monospace"
        fontWeight="700"
        fill="#3730a3"
      >
        Δvₓ,min = {fmtSciUnicode(dvMin, 2)} m s⁻¹{overflowTag}
      </text>
    </svg>
  );
}

function DeBroglieSVG({
  U,
  lam100,
  lamTrue,
  lamTrap,
}: {
  U: number;
  lam100: number;
  lamTrue: number;
  lamTrap: number;
}) {
  const W = 600;
  const H = 320;
  const padL = 62;
  const padR = 26;
  const padT = 28;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxU = 1600;
  const maxLam = 270;

  const xOf = (u: number) => padL + (u / maxU) * plotW;
  const yOf = (lam: number) => padT + plotH - (Math.min(maxLam, lam) / maxLam) * plotH;

  let dTrue = '';
  let dTrap = '';
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const u = 25 + (i / steps) * (maxU - 25);
    const lt = computeDeBroglie(u).lambda_pm;
    const lm = lam100 * (100 / u);
    dTrue += `${i === 0 ? 'M' : 'L'} ${xOf(u).toFixed(1)} ${yOf(lt).toFixed(1)} `;
    if (lm <= maxLam) {
      dTrap += `${dTrap === '' ? 'M' : 'L'} ${xOf(u).toFixed(1)} ${yOf(lm).toFixed(1)} `;
    }
  }

  const ax = xOf(100);
  const ay = yOf(lam100);
  const ux = xOf(U);
  const yTrue = yOf(lamTrue);
  const yTrap = yOf(lamTrap);
  const lblAnchor = ux > W - 155 ? 'end' : 'start';
  const lblDx = ux > W - 155 ? -10 : 10;
  const legX = W - 244;
  const legY = padT + 10;

  return (
    <svg
      data-testid="svg-debroglie"
      viewBox="0 0 600 320"
      className="w-full h-auto block"
      role="img"
      aria-label="Graph of electron de Broglie wavelength versus accelerating voltage comparing U^-1/2 physics against U^-1 misconception"
    >
      <rect x={padL} y={padT} width={plotW} height={plotH} fill="#ffffff" stroke="#e2e8f0" />

      {[50, 100, 150, 200, 250].map((lTick) => {
        const y = yOf(lTick);
        return (
          <g key={lTick}>
            <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#f1f5f9" strokeWidth="1" />
            <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#64748b">
              {lTick}
            </text>
          </g>
        );
      })}

      {[0, 400, 800, 1200, 1600].map((uTick) => {
        const x = xOf(uTick);
        return (
          <g key={uTick}>
            <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#f1f5f9" strokeWidth="1" />
            <text x={x} y={padT + plotH + 17} textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#64748b">
              {uTick}
            </text>
          </g>
        );
      })}

      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.4" />
      <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#475569" strokeWidth="1.4" />

      <text x={padL + plotW / 2} y={H - 8} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#334155">
        Accelerating Voltage U (V)
      </text>
      <text
        x="17"
        y={padT + plotH / 2}
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="600"
        fill="#334155"
        transform={`rotate(-90 17 ${padT + plotH / 2})`}
      >
        Wavelength  λ (pm)
      </text>

      <path d={dTrap} fill="none" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="6 4" />
      <path d={dTrue} fill="none" stroke="#4f46e5" strokeWidth="2.8" />

      <circle cx={ax} cy={ay} r="4.5" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <text x={ax + 8} y={ay - 8} fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#475569">
        Anchor (100 V, 122.6 pm)
      </text>

      <line x1={ux} y1={padT} x2={ux} y2={padT + plotH} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
      {Math.abs(U - 100) > 2 && lamTrap <= maxLam && (
        <line x1={ux} y1={yTrue} x2={ux} y2={yTrap} stroke="#e11d48" strokeWidth="2" strokeOpacity="0.55" />
      )}
      {lamTrap <= maxLam && <circle cx={ux} cy={yTrap} r="5" fill="#e11d48" stroke="#ffffff" strokeWidth="1.8" />}
      <circle cx={ux} cy={yTrue} r="6" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />

      <text
        x={ux + lblDx}
        y={yTrue - 8}
        textAnchor={lblAnchor}
        fontSize="11"
        fontFamily="IBM Plex Mono, monospace"
        fontWeight="700"
        fill="#3730a3"
      >
        {lamTrue.toFixed(1)} pm
      </text>

      <rect x={legX} y={legY} width="208" height="52" rx="6" fill="#ffffff" fillOpacity="0.94" stroke="#e2e8f0" />
      <line x1={legX + 12} y1={legY + 18} x2={legX + 36} y2={legY + 18} stroke="#4f46e5" strokeWidth="2.8" />
      <text x={legX + 44} y={legY + 22} fontSize="11" fontWeight="600" fill="#1e293b">
        Correct physics: λ ∝ U⁻¹/²
      </text>
      <line x1={legX + 12} y1={legY + 38} x2={legX + 36} y2={legY + 38} stroke="#e11d48" strokeWidth="2.2" strokeDasharray="5 3" />
      <text x={legX + 44} y={legY + 42} fontSize="11" fontWeight="500" fill="#be123c">
        Misconception: λ ∝ U⁻¹
      </text>
    </svg>
  );
}
