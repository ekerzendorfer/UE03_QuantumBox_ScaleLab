import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Split } from 'lucide-react';
import { compute2DBox, compute3DBox } from '../physics/quantum';
import { SciNum } from '../physics/format';
import { MathFormula } from './MathFormula';

interface Box3DPreset {
  key: 'generic' | 'cubic' | 'h1';
  label: string;
  lx: number;
  ly: number;
  lz: number;
  unlockedOnly: boolean;
}

const BOX3D_PRESETS: Box3DPreset[] = [
  { key: 'generic', label: 'Generic (1.20 / 2.00 / 3.00 nm)', lx: 1.2, ly: 2.0, lz: 3.0, unlockedOnly: false },
  { key: 'cubic', label: 'Cubic (1.50 / 1.50 / 1.50 nm)', lx: 1.5, ly: 1.5, lz: 1.5, unlockedOnly: false },
  { key: 'h1', label: 'UE 03 Task H1 (1.00 / 2.00 / 3.00 nm)', lx: 1.0, ly: 2.0, lz: 3.0, unlockedOnly: true },
];

const NODE_LABELS: Record<string, React.ReactNode> = {
  '1,1': '0 internal nodes',
  '1,2': (
    <>
      1 horizontal node (y = L<sub>y</sub>/2)
    </>
  ),
  '2,1': (
    <>
      1 vertical node (x = L<sub>x</sub>/2)
    </>
  ),
  '2,2': '2 orthogonal nodes',
};

interface Tab2D3DBoxProps {
  ue03Unlocked: boolean;
}

export function Tab2D3DBox({ ue03Unlocked }: Tab2D3DBoxProps) {
  // Section A: 2D Box
  const [Lx2d, setLx2d] = useState<number>(1.0);
  const [Ly2d, setLy2d] = useState<number>(1.0);
  const [electrons2d, setElectrons2d] = useState<number>(6);
  const [selected2d, setSelected2d] = useState<string>('1,1');

  // Section B: 3D Box
  const [Lx3d, setLx3d] = useState<number>(1.2);
  const [Ly3d, setLy3d] = useState<number>(2.0);
  const [Lz3d, setLz3d] = useState<number>(3.0);
  const [active3dKey, setActive3dKey] = useState<Box3DPreset['key'] | null>('generic');

  useEffect(() => {
    if (!ue03Unlocked && active3dKey === 'h1') {
      setActive3dKey('generic');
      setLx3d(1.2);
      setLy3d(2.0);
      setLz3d(3.0);
    }
  }, [ue03Unlocked, active3dKey]);

  const data2d = compute2DBox(Lx2d, Ly2d);
  const data3d = compute3DBox(Lx3d, Ly3d, Lz3d);

  const e12 = data2d.levels.find((l) => l.nx === 1 && l.ny === 2)!;
  const e21 = data2d.levels.find((l) => l.nx === 2 && l.ny === 1)!;
  const splitEv = Math.abs(e12.energy_eV - e21.energy_eV);

  const shortestPct =
    data3d.shortestEdgeAxis === 'x'
      ? data3d.sharesPct.x
      : data3d.shortestEdgeAxis === 'y'
        ? data3d.sharesPct.y
        : data3d.sharesPct.z;

  const apply3DPreset = (preset: Box3DPreset) => {
    setActive3dKey(preset.key);
    setLx3d(preset.lx);
    setLy3d(preset.ly);
    setLz3d(preset.lz);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* SECTION A: 2D BOX */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">Section A &middot; Symmetry &amp; Degeneracy (G2 &amp; C1)</p>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 mt-0.5">
              Square vs. Rectangular 2D Box
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
              <span className="text-xs font-semibold text-slate-700">Electrons:</span>
              <button
                type="button"
                aria-label="Decrease electron count"
                onClick={() => setElectrons2d((c) => Math.max(0, c - 1))}
                className="w-8 h-8 rounded-md bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 transition-colors flex items-center justify-center"
              >
                &minus;
              </button>
              <span id="val-e2d-count" className="font-mono text-sm font-bold text-indigo-700 w-5 text-center">
                {electrons2d}
              </span>
              <button
                type="button"
                aria-label="Increase electron count"
                onClick={() => setElectrons2d((c) => Math.min(8, c + 1))}
                className="w-8 h-8 rounded-md bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 transition-colors flex items-center justify-center"
              >
                +
              </button>
            </div>

            <button
              id="btn-reset-square"
              type="button"
              onClick={() => {
                setLx2d(1.0);
                setLy2d(1.0);
              }}
              className="px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors whitespace-nowrap"
            >
              Reset to Square (L<sub>x</sub> = L<sub>y</sub>)
            </button>
          </div>
        </div>

        {/* Lx / Ly Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label htmlFor="slider-2d-lx" className="text-sm font-semibold text-slate-800">
                Box width L<sub>x</sub>
              </label>
              <span className="font-mono text-sm font-semibold text-indigo-700">{Lx2d.toFixed(2)} nm</span>
            </div>
            <input
              id="slider-2d-lx"
              type="range"
              min={0.5}
              max={2.0}
              step={0.05}
              value={Lx2d}
              onChange={(e) => setLx2d(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between font-mono text-[11px] text-slate-400 mt-1">
              <span>0.50 nm</span>
              <span>1.00 nm</span>
              <span>1.50 nm</span>
              <span>2.00 nm</span>
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label htmlFor="slider-2d-ly" className="text-sm font-semibold text-slate-800">
                Box height L<sub>y</sub>
              </label>
              <span className="font-mono text-sm font-semibold text-indigo-700">{Ly2d.toFixed(2)} nm</span>
            </div>
            <input
              id="slider-2d-ly"
              type="range"
              min={0.5}
              max={2.0}
              step={0.05}
              value={Ly2d}
              onChange={(e) => setLy2d(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between font-mono text-[11px] text-slate-400 mt-1">
              <span>0.50 nm</span>
              <span>1.00 nm</span>
              <span>1.50 nm</span>
              <span>2.00 nm</span>
            </div>
          </div>
        </div>

        {/* Degeneracy / Splitting Callout Banner */}
        <div
          className={`rounded-lg px-4 py-3 flex items-start gap-3 border ${
            data2d.isDegenerate
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
              : 'bg-amber-50/80 border-amber-200 text-amber-950'
          }`}
        >
          {data2d.isDegenerate ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <Split className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="text-xs sm:text-sm leading-relaxed">
            <strong id="box2d-status-title" className="font-semibold block">
              {data2d.isDegenerate ? (
                <>
                  Degenerate: E(1,2) = E(2,1) = 5 E<sub>0</sub>, yet distinct spatial states!
                </>
              ) : Ly2d > Lx2d ? (
                <>
                  Symmetry broken (L<sub>y</sub> &gt; L<sub>x</sub>): E(1,2) drops below E(2,1) by {splitEv.toFixed(2)} eV
                </>
              ) : (
                <>
                  Symmetry broken (L<sub>x</sub> &gt; L<sub>y</sub>): E(2,1) drops below E(1,2) by {splitEv.toFixed(2)} eV
                </>
              )}
            </strong>
            <span className={`block text-xs mt-0.5 ${data2d.isDegenerate ? 'text-emerald-800' : 'text-amber-900'}`}>
              {data2d.isDegenerate ? (
                <>
                  Because L<sub>x</sub> = L<sub>y</sub>, swapping n<sub>x</sub> and n<sub>y</sub> leaves the energy
                  unchanged while rotating the nodal line by 90&deg;. Drag L<sub>x</sub> or L<sub>y</sub> to break
                  symmetry.
                </>
              ) : Ly2d > Lx2d ? (
                <>
                  In (1,2), the larger quantum number n<sub>y</sub> = 2 sits over the longer edge L<sub>y</sub>
                  <sup>2</sup> ({Ly2d.toFixed(2)}&sup2; nm&sup2;), lowering its energy to {e12.inUnitsOfE0.toFixed(2)} E
                  <sub>0</sub> compared to {e21.inUnitsOfE0.toFixed(2)} E<sub>0</sub> for (2,1).
                </>
              ) : (
                <>
                  In (2,1), the larger quantum number n<sub>x</sub> = 2 sits over the longer edge L<sub>x</sub>
                  <sup>2</sup> ({Lx2d.toFixed(2)}&sup2; nm&sup2;), lowering its energy to {e21.inUnitsOfE0.toFixed(2)} E
                  <sub>0</sub> compared to {e12.inUnitsOfE0.toFixed(2)} E<sub>0</sub> for (1,2).
                </>
              )}
            </span>
          </div>
        </div>

        {/* 2D Density Grid + Energy Level Diagram */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Probability Densities <MathFormula tex="|\psi_{n_x,n_y}(x,y)|^2" />
              </h3>
              <span className="text-xs text-slate-500">Tap any state card to highlight its energy level</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {data2d.levels.map((lv) => {
                const key = `${lv.nx},${lv.ny}`;
                const isSelected = selected2d === key;
                return (
                  <button
                    key={key}
                    type="button"
                    data-state2d={key}
                    onClick={() => setSelected2d(key)}
                    className={`text-left rounded-xl p-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                      isSelected
                        ? 'bg-indigo-50/40 border-2 border-indigo-600'
                        : 'bg-slate-50 border border-slate-200 hover:bg-indigo-50/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        (n<sub>x</sub>, n<sub>y</sub>) = ({lv.nx}, {lv.ny})
                      </span>
                      <span className="font-mono text-xs font-semibold text-indigo-700">
                        {lv.inUnitsOfE0.toFixed(2)} E<sub>0</sub>
                      </span>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-1.5 flex items-center justify-center">
                      <DensityCanvas2D nx={lv.nx} ny={lv.ny} Lx={Lx2d} Ly={Ly2d} />
                    </div>
                    <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500">
                      <span>{NODE_LABELS[key]}</span>
                      <span className="font-mono">{lv.energy_eV.toFixed(2)} eV</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-bold text-slate-900">2D Energy Level Diagram</h3>
              <span className="font-mono text-xs text-slate-500">
                E<sub>0</sub> = {data2d.E0_eV.toFixed(3)} eV
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
              <EnergyLevels2DSVG
                levels={data2d.levels}
                isDegenerate={data2d.isDegenerate}
                electrons={electrons2d}
                selectedKey={selected2d}
              />
            </div>
            <div className="text-xs text-slate-600 leading-relaxed overflow-x-auto">
              <MathFormula tex="E_{n_x,n_y} = \frac{h^2}{8 m_e}\!\left(\frac{n_x^2}{L_x^2} + \frac{n_y^2}{L_y^2}\right) = E_0\!\left(n_x^2 + n_y^2 \frac{L_x^2}{L_y^2}\right)" />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION B: 3D RECTANGULAR BOX */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">Section B &middot; Ground-State Edge Dominance (H1)</p>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 mt-0.5">
              3D Rectangular Box &amp; Shortest-Edge Sanity Check
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="3D box presets">
            {BOX3D_PRESETS.filter((p) => !p.unlockedOnly || ue03Unlocked).map((preset) => {
              const isActive = active3dKey === preset.key;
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
                  id={preset.key === 'h1' ? 'preset-3d-h1' : undefined}
                  type="button"
                  onClick={() => apply3DPreset(preset)}
                  className={`px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-lg text-xs border transition-colors whitespace-nowrap ${cls}`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Edge Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { id: 'slider-3d-lx', label: 'Edge L', sub: 'x', color: 'text-indigo-700', val: Lx3d, set: setLx3d },
            { id: 'slider-3d-ly', label: 'Edge L', sub: 'y', color: 'text-amber-700', val: Ly3d, set: setLy3d },
            { id: 'slider-3d-lz', label: 'Edge L', sub: 'z', color: 'text-emerald-700', val: Lz3d, set: setLz3d },
          ].map((item) => (
            <div key={item.id}>
              <div className="flex items-baseline justify-between mb-2">
                <label htmlFor={item.id} className={`text-sm font-semibold ${item.color}`}>
                  {item.label}
                  <sub>{item.sub}</sub>
                </label>
                <span className="font-mono text-sm font-bold text-slate-900">{item.val.toFixed(2)} nm</span>
              </div>
              <input
                id={item.id}
                type="range"
                min={0.5}
                max={4.0}
                step={0.05}
                value={item.val}
                onChange={(e) => {
                  item.set(parseFloat(e.target.value));
                  setActive3dKey(null);
                }}
                className="w-full"
              />
              <div className="flex justify-between font-mono text-[11px] text-slate-400 mt-1">
                <span>0.50 nm</span>
                <span>4.00 nm</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-sm text-slate-700">
                <MathFormula tex="E_{1,1,1} = \frac{h^2}{8 m_e}\!\left(\frac{1}{L_x^2} + \frac{1}{L_y^2} + \frac{1}{L_z^2}\right)" />
              </div>
              <div className="font-mono text-base font-bold text-slate-900">
                <span id="val-3d-total-j">
                  <SciNum value={data3d.E111_J} unit="J" />
                </span>
                <span className="text-xs font-normal text-slate-500 ml-1.5">({data3d.E111_eV.toFixed(3)} eV)</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>
                  Relative energy share by edge (<MathFormula tex="1/L_i^2" />)
                </span>
                <span className="font-mono text-slate-500">Sum = 100%</span>
              </div>
              <div className="h-9 w-full rounded-lg overflow-hidden flex border border-slate-200 font-mono text-xs font-semibold text-white">
                <div
                  className="bg-indigo-600 flex items-center justify-center overflow-hidden px-1 transition-all duration-150"
                  style={{ width: `${data3d.sharesPct.x.toFixed(2)}%` }}
                >
                  {data3d.sharesPct.x >= 9 && <span className="truncate">{data3d.sharesPct.x.toFixed(1)}%</span>}
                </div>
                <div
                  className="bg-amber-500 flex items-center justify-center overflow-hidden px-1 transition-all duration-150"
                  style={{ width: `${data3d.sharesPct.y.toFixed(2)}%` }}
                >
                  {data3d.sharesPct.y >= 9 && <span className="truncate">{data3d.sharesPct.y.toFixed(1)}%</span>}
                </div>
                <div
                  className="bg-emerald-600 flex items-center justify-center overflow-hidden px-1 transition-all duration-150"
                  style={{ width: `${data3d.sharesPct.z.toFixed(2)}%` }}
                >
                  {data3d.sharesPct.z >= 9 && <span className="truncate">{data3d.sharesPct.z.toFixed(1)}%</span>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-xs pt-1">
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 sm:px-3 py-2">
                  <div className="text-[11px] font-sans font-semibold text-indigo-700">
                    1 / L<sub>x</sub>
                    <sup>2</sup> share
                  </div>
                  <div id="share-3d-x" className="font-bold text-slate-900 mt-0.5">
                    {data3d.sharesPct.x.toFixed(1)}%
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 sm:px-3 py-2">
                  <div className="text-[11px] font-sans font-semibold text-amber-700">
                    1 / L<sub>y</sub>
                    <sup>2</sup> share
                  </div>
                  <div id="share-3d-y" className="font-bold text-slate-900 mt-0.5">
                    {data3d.sharesPct.y.toFixed(1)}%
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 sm:px-3 py-2">
                  <div className="text-[11px] font-sans font-semibold text-emerald-700">
                    1 / L<sub>z</sub>
                    <sup>2</sup> share
                  </div>
                  <div id="share-3d-z" className="font-bold text-slate-900 mt-0.5">
                    {data3d.sharesPct.z.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-emerald-50/75 border border-emerald-200 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-800">Sanity-Check Lower Bound</span>
              <span className="font-mono text-[11px] font-semibold text-emerald-700">VERIFIED ✓</span>
            </div>
            <div className="font-mono text-xs sm:text-sm text-emerald-950 bg-white/80 border border-emerald-200/80 rounded-lg px-3 py-2.5 space-y-1">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-600 font-sans">
                  Shortest edge (L<sub>{data3d.shortestEdgeAxis}</sub> = {data3d.shortestEdge_nm.toFixed(2)} nm):
                </span>
                <strong>
                  <SciNum value={data3d.shortestEdge1D_J} unit="J" />
                </strong>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-600 font-sans">
                  Full 3D ground state E<sub>1,1,1</sub>:
                </span>
                <strong className="text-emerald-800">
                  <SciNum value={data3d.E111_J} unit="J" />
                </strong>
              </div>
            </div>
            <p className="text-xs text-emerald-950 leading-relaxed">
              <strong>
                E<sub>1,1,1</sub>
                <sup>3D</sup> &gt; E<sub>1</sub>
                <sup>shortest edge</sup>
              </strong>{' '}
              &mdash; the shortest edge alone supplies <strong>{shortestPct.toFixed(1)}%</strong> of the total{' '}
              <SciNum value={data3d.E111_J} unit="J" />. Any result below{' '}
              <SciNum value={data3d.shortestEdge1D_J} unit="J" /> is impossible!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DensityCanvas2D({ nx, ny, Lx, Ly }: { nx: number; ny: number; Lx: number; Ly: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 220;
    const cssH = 165;
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, cssW, cssH);

    const padX = 14;
    const padT = 10;
    const padB = 22;
    const maxW = cssW - padX * 2;
    const maxH = cssH - padT - padB;
    const scale = Math.min(maxW / Lx, maxH / Ly);
    const rectW = Math.max(32, Math.round(Lx * scale));
    const rectH = Math.max(32, Math.round(Ly * scale));
    const ox = Math.round((cssW - rectW) / 2);
    const oy = Math.round(padT + (maxH - rectH) / 2);

    const imgCanvas = document.createElement('canvas');
    imgCanvas.width = rectW;
    imgCanvas.height = rectH;
    const ictx = imgCanvas.getContext('2d');
    if (ictx) {
      const imgData = ictx.createImageData(rectW, rectH);
      const data = imgData.data;
      for (let py = 0; py < rectH; py++) {
        const fy = (py + 0.5) / rectH;
        const sy = Math.sin(ny * Math.PI * fy);
        const sy2 = sy * sy;
        for (let px = 0; px < rectW; px++) {
          const fx = (px + 0.5) / rectW;
          const sx = Math.sin(nx * Math.PI * fx);
          const prob = sx * sx * sy2;
          const t = Math.pow(prob, 0.78);
          let r: number, g: number, b: number;
          if (t < 0.5) {
            const u = t / 0.5;
            r = Math.round(241 + u * (129 - 241));
            g = Math.round(245 + u * (140 - 245));
            b = Math.round(249 + u * (248 - 249));
          } else {
            const u = (t - 0.5) / 0.5;
            r = Math.round(129 + u * (49 - 129));
            g = Math.round(140 + u * (46 - 140));
            b = Math.round(248 + u * (129 - 248));
          }
          const idx = (py * rectW + px) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }
      ictx.putImageData(imgData, 0, 0);
      ctx.drawImage(imgCanvas, ox, oy, rectW, rectH);
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    for (let kx = 1; kx < nx; kx++) {
      const xLine = ox + (kx / nx) * rectW;
      ctx.beginPath();
      ctx.moveTo(xLine, oy);
      ctx.lineTo(xLine, oy + rectH);
      ctx.stroke();
    }
    for (let ky = 1; ky < ny; ky++) {
      const yLine = oy + (ky / ny) * rectH;
      ctx.beginPath();
      ctx.moveTo(ox, yLine);
      ctx.lineTo(ox + rectW, yLine);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox, oy, rectW, rectH);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 9.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Lx.toFixed(2)} × ${Ly.toFixed(2)} nm`, cssW / 2, cssH - 6);
    ctx.restore();
  }, [nx, ny, Lx, Ly]);

  return (
    <canvas
      ref={canvasRef}
      data-testid={`canvas-2d-${nx}${ny}`}
      width={220}
      height={165}
      className="w-full h-auto block rounded"
    />
  );
}

function EnergyLevels2DSVG({
  levels,
  isDegenerate,
  electrons,
  selectedKey,
}: {
  levels: ReturnType<typeof compute2DBox>['levels'];
  isDegenerate: boolean;
  electrons: number;
  selectedKey: string;
}) {
  const W = 420;
  const H = 430;
  const padT = 38;
  const padB = 42;
  const axisX = 56;

  const sorted = [...levels].sort((a, b) => a.inUnitsOfE0 - b.inUnitsOfE0);
  const occupancy = new Map<string, number>();
  levels.forEach((l) => occupancy.set(`${l.nx},${l.ny}`, 0));

  let rem = electrons;
  const fill11 = Math.min(2, rem);
  occupancy.set('1,1', fill11);
  rem -= fill11;

  if (isDegenerate) {
    if (rem >= 1) {
      occupancy.set('1,2', 1);
      rem -= 1;
    }
    if (rem >= 1) {
      occupancy.set('2,1', 1);
      rem -= 1;
    }
    if (rem >= 1) {
      occupancy.set('1,2', 2);
      rem -= 1;
    }
    if (rem >= 1) {
      occupancy.set('2,1', 2);
      rem -= 1;
    }
    if (rem >= 1) {
      occupancy.set('2,2', Math.min(2, rem));
    }
  } else {
    for (const lv of sorted) {
      const k = `${lv.nx},${lv.ny}`;
      if (k === '1,1') continue;
      const take = Math.min(2, rem);
      occupancy.set(k, take);
      rem -= take;
    }
  }

  const maxE = Math.max(...levels.map((l) => l.inUnitsOfE0)) * 1.12;
  const yForE = (e0Units: number) => H - padB - (e0Units / maxE) * (H - padT - padB);
  const stepE = maxE > 18 ? 5 : 2;
  const ticks: number[] = [];
  for (let t = 0; t <= maxE; t += stepE) ticks.push(t);

  const lv12 = levels.find((l) => l.nx === 1 && l.ny === 2)!;
  const lv21 = levels.find((l) => l.nx === 2 && l.ny === 1)!;
  const y12 = yForE(lv12.inUnitsOfE0);
  const y21 = yForE(lv21.inUnitsOfE0);

  return (
    <svg
      data-testid="svg-2d-levels"
      viewBox="0 0 420 430"
      className="w-full h-auto block"
      role="img"
      aria-label="2D box energy levels showing degeneracy and symmetry splitting"
    >
      <line x1={axisX} y1={padT - 12} x2={axisX} y2={H - padB} stroke="#475569" strokeWidth="1.6" />
      <polygon points={`${axisX},${padT - 18} ${axisX - 4},${padT - 9} ${axisX + 4},${padT - 9}`} fill="#475569" />
      <text
        x="18"
        y={(padT + H - padB) / 2}
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="#475569"
        transform={`rotate(-90 18 ${(padT + H - padB) / 2})`}
      >
        Energy (units of E₀)
      </text>

      {ticks.map((t) => {
        const ty = yForE(t);
        return (
          <g key={t}>
            <line x1={axisX - 4} y1={ty} x2={W - 18} y2={ty} stroke="#e2e8f0" strokeWidth="1" />
            <text x={axisX - 9} y={ty + 3.5} textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#64748b">
              {t}
            </text>
          </g>
        );
      })}

      {levels.map((lv) => {
        const key = `${lv.nx},${lv.ny}`;
        const y = yForE(lv.inUnitsOfE0);
        const isSelected = selectedKey === key;
        const occ = occupancy.get(key) ?? 0;

        let x1 = 92;
        let x2 = 286;
        if (isDegenerate && key === '1,2') {
          x1 = 84;
          x2 = 176;
        } else if (isDegenerate && key === '2,1') {
          x1 = 198;
          x2 = 290;
        }
        const cx = (x1 + x2) / 2;
        const strokeColor = isSelected ? '#4f46e5' : key === '1,2' || key === '2,1' ? '#d97706' : '#334155';
        const spinColor = isSelected ? '#3730a3' : '#1e293b';

        return (
          <g key={key}>
            {isSelected && (
              <rect
                x={x1 - 6}
                y={y - 15}
                width={x2 - x1 + 12}
                height="30"
                rx="6"
                fill="rgba(79,70,229,0.10)"
                stroke="#c7d2fe"
                strokeWidth="1"
              />
            )}
            <line x1={x1} y1={y} x2={x2} y2={y} stroke={strokeColor} strokeWidth={isSelected ? 3.5 : 2.5} strokeLinecap="round" />

            {occ >= 1 && (
              <g stroke={spinColor} strokeWidth="2" strokeLinecap="round" fill="none">
                <line x1={occ === 2 ? cx - 6 : cx} y1={y + 9} x2={occ === 2 ? cx - 6 : cx} y2={y - 10} />
                <polyline
                  points={`${(occ === 2 ? cx - 6 : cx) - 4},${y - 5} ${occ === 2 ? cx - 6 : cx},${y - 11} ${(occ === 2 ? cx - 6 : cx) + 4},${y - 5}`}
                />
              </g>
            )}
            {occ >= 2 && (
              <g stroke={spinColor} strokeWidth="2" strokeLinecap="round" fill="none">
                <line x1={cx + 6} y1={y - 10} x2={cx + 6} y2={y + 9} />
                <polyline points={`${cx + 2},${y + 4} ${cx + 6},${y + 10} ${cx + 10},${y + 4}`} />
              </g>
            )}

            {isDegenerate && (key === '1,2' || key === '2,1') ? (
              <>
                <text
                  x={cx}
                  y={y + 22}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                  fill={isSelected ? '#4338ca' : '#b45309'}
                >
                  ({lv.nx},{lv.ny})
                </text>
                {key === '2,1' && (
                  <>
                    <text x="302" y={y - 1} fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="700" fill="#047857">
                      5.00 E₀
                    </text>
                    <text x="302" y={y + 13} fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#64748b">
                      {lv.energy_eV.toFixed(2)} eV
                    </text>
                  </>
                )}
              </>
            ) : (
              <>
                <text
                  x="302"
                  y={y - 1}
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                  fill={isSelected ? '#4338ca' : '#1e293b'}
                >
                  ({lv.nx},{lv.ny}) · {lv.inUnitsOfE0.toFixed(2)} E₀
                </text>
                <text x="302" y={y + 13} fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#64748b">
                  {lv.energy_eV.toFixed(2)} eV
                </text>
              </>
            )}
          </g>
        );
      })}

      {!isDegenerate && Math.abs(y12 - y21) > 10 && (
        <path
          d={`M 82 ${y12.toFixed(1)} L 76 ${y12.toFixed(1)} L 76 ${y21.toFixed(1)} L 82 ${y21.toFixed(1)}`}
          fill="none"
          stroke="#d97706"
          strokeWidth="1.6"
        />
      )}

      <text x={W / 2 + 12} y={H - 12} textAnchor="middle" fontSize="10.5" fill="#64748b">
        Showing {electrons} electron{electrons === 1 ? '' : 's'} filled via Aufbau &amp; Pauli exclusion
      </text>
    </svg>
  );
}
