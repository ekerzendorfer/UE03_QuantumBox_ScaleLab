/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Box, Gauge, GraduationCap, Waves } from 'lucide-react';
import { Tab1DPolyenes } from './components/Tab1DPolyenes';
import { Tab2D3DBox } from './components/Tab2D3DBox';
import { Tab3ScalesTraps } from './components/Tab3ScalesTraps';
import { Tab4Coach } from './components/Tab4Coach';

type TabId = '1' | '2' | '3' | '4';

interface TabMeta {
  id: TabId;
  desktopLabel: string;
  mobileLabel: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const TABS: TabMeta[] = [
  { id: '1', desktopLabel: '1. 1D Box & Polyenes', mobileLabel: '1D Box', Icon: Waves },
  { id: '2', desktopLabel: '2. 2D Degeneracy & 3D Box', mobileLabel: '2D/3D', Icon: Box },
  { id: '3', desktopLabel: '3. Scales & Exam Traps', mobileLabel: 'Scales', Icon: Gauge },
  { id: '4', desktopLabel: '4. Calculation Coach', mobileLabel: 'Coach', Icon: GraduationCap },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('1');
  const [ue03Unlocked, setUe03Unlocked] = useState<boolean>(false);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      const next = TABS[(idx + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (e.key === 'ArrowLeft') {
      const prev = TABS[(idx - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navigation Header (Slate-900 academic worksheet header) */}
      <header className="bg-slate-900 text-slate-100 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
          {/* Left: Cross-Repository Course Links & Title */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5 min-w-0">
            <nav aria-label="Course navigation" className="flex items-center gap-3 text-xs font-medium text-slate-300 shrink-0">
              <a
                href="https://ekerzendorfer.github.io/IMPC_PHCH_II_UE/index.html"
                className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                &larr; Course Hub
              </a>
              <span className="text-slate-600" aria-hidden="true">
                |
              </span>
              <a
                href="https://ekerzendorfer.github.io/IMPC_PHCH_II_UE/unit03_shell_quantum.html"
                className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                UE 03 Sheet
              </a>
            </nav>

            <div className="hidden sm:block h-6 w-px bg-slate-700 shrink-0" aria-hidden="true" />

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight truncate">
                UE 03 &middot; Quantum Box &amp; Scale Lab
              </h1>
              <p className="text-xs text-slate-400 leading-snug truncate">
                Interactive Model &amp; Calculation Process Coach
              </p>
            </div>
          </div>

          {/* Right: Anti-Spoiler Toggle Switch */}
          <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0 bg-slate-800/70 border border-slate-700/80 rounded-lg px-3.5 py-2">
            <div className="text-left lg:text-right min-w-0">
              <label
                htmlFor="ue03-unlock-toggle"
                className="block text-xs font-medium text-slate-100 cursor-pointer leading-tight"
              >
                Unlock UE 03 exercise comparison presets
              </label>
              <span className="block text-[11px] text-slate-400 leading-tight mt-0.5">
                Use after working on paper (R1, R2, H1)
              </span>
            </div>

            <button
              id="ue03-unlock-toggle"
              type="button"
              role="switch"
              aria-checked={ue03Unlocked}
              aria-label="Unlock UE 03 exercise comparison presets (use after working on paper)"
              onClick={() => setUe03Unlocked((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border p-0.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${
                ue03Unlocked ? 'bg-amber-500 border-amber-400' : 'bg-slate-700 border-slate-600'
              }`}
            >
              <span
                className={`pointer-events-none inline-block w-[18px] h-[18px] rounded-full bg-white shadow-sm transition-transform ${
                  ue03Unlocked ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>

            <span
              id="ue03-unlock-state"
              className={`font-mono text-[11px] font-semibold w-16 text-right whitespace-nowrap ${
                ue03Unlocked ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              {ue03Unlocked ? 'UNLOCKED' : 'LOCKED'}
            </span>
          </div>
        </div>
      </header>

      {/* Desktop / Projector Horizontal Pill Tab Bar (hidden on mobile < 768px) */}
      <div className="hidden md:block bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          <div
            role="tablist"
            aria-label="Quantum lab modules"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {TABS.map((tab, idx) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-btn-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls={`tab-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                    active
                      ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                      : 'text-slate-600 font-medium hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <tab.Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                  <span>{tab.desktopLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Container (pb-24 on mobile so fixed bottom bar never overlaps controls) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-24 md:pb-10">
        <section id="tab-panel-1" role="tabpanel" aria-labelledby="tab-btn-1" hidden={activeTab !== '1'}>
          <Tab1DPolyenes ue03Unlocked={ue03Unlocked} />
        </section>

        <section id="tab-panel-2" role="tabpanel" aria-labelledby="tab-btn-2" hidden={activeTab !== '2'}>
          <Tab2D3DBox ue03Unlocked={ue03Unlocked} />
        </section>

        <section id="tab-panel-3" role="tabpanel" aria-labelledby="tab-btn-3" hidden={activeTab !== '3'}>
          <Tab3ScalesTraps ue03Unlocked={ue03Unlocked} />
        </section>

        <section id="tab-panel-4" role="tabpanel" aria-labelledby="tab-btn-4" hidden={activeTab !== '4'}>
          <Tab4Coach />
        </section>

        {/* Quiet Worksheet Constants Footer inside flow above mobile bottom padding */}
        <footer className="mt-8 pt-4 border-t border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-xs text-slate-500">
          <div className="font-mono flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
            <span>
              h = 6.626 &times; 10<sup>&minus;34</sup> J&middot;s
            </span>
            <span>
              c = 2.9979 &times; 10<sup>8</sup> m&middot;s<sup>&minus;1</sup>
            </span>
            <span>
              m<sub>e</sub> = 9.109 &times; 10<sup>&minus;31</sup> kg
            </span>
            <span>
              m<sub>p</sub> = 1.673 &times; 10<sup>&minus;27</sup> kg
            </span>
            <span>
              1 eV = 1.602 &times; 10<sup>&minus;19</sup> J
            </span>
          </div>
          <div className="text-[11px] text-slate-400 shrink-0">
            Physical Chemistry II &middot; UE 03 &middot; FH IMC Krems (Bachelor Applied Chemistry)
          </div>
        </footer>
      </main>

      {/* Mobile-First Fixed Bottom Navigation Bar (< 768px only) */}
      <nav
        aria-label="Mobile module navigation"
        className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur border-t border-slate-200 md:hidden pb-[env(safe-area-inset-bottom)]"
      >
        <div role="tablist" aria-label="Quantum lab mobile modules" className="grid grid-cols-4 items-stretch">
          {TABS.map((tab, idx) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`mobile-tab-btn-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`tab-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`relative min-h-[56px] py-2 px-1 flex flex-col items-center justify-center gap-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600 ${
                  active ? 'text-indigo-600 font-semibold' : 'text-slate-500 font-medium hover:text-slate-800'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-4 h-0.5 bg-indigo-600 rounded-b-full"
                  />
                )}
                <tab.Icon className="w-5 h-5 shrink-0" aria-hidden={true} />
                <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">{tab.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
