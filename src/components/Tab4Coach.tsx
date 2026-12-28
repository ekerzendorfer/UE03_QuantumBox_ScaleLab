import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface QuizOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: React.ReactNode;
}

interface QuizQuestion {
  id: string;
  topic: string;
  prompt: React.ReactNode;
  options: QuizOption[];
  correct: 'A' | 'B' | 'C' | 'D';
  explanation: React.ReactNode;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: '1D Box Scaling',
    prompt: (
      <>
        If the box length <em>L</em> doubles while the &pi;-electron count <em>N</em> stays constant, how does the HOMO
        &rarr; LUMO absorption wavelength &lambda; change?
      </>
    ),
    options: [
      { key: 'A', text: 'Decreases by a factor of 2 (λ / 2)' },
      { key: 'B', text: 'Increases by a factor of 2 (2λ)' },
      { key: 'C', text: 'Increases by a factor of 4 (4λ)' },
      {
        key: 'D',
        text: (
          <>
            Stays unchanged because <em>N</em> is constant
          </>
        ),
      },
    ],
    correct: 'C',
    explanation: (
      <>
        In the 1D box, &Delta;E = (n<sub>LUMO</sub>
        <sup>2</sup> &minus; n<sub>HOMO</sub>
        <sup>2</sup>)&middot;h<sup>2</sup>/(8m<sub>e</sub>L<sup>2</sup>) scales as L<sup>&minus;2</sup>, so doubling L
        divides &Delta;E by 4. Because &lambda; = hc/&Delta;E is inversely proportional to &Delta;E, the absorption
        wavelength becomes 4 times longer.
      </>
    ),
  },
  {
    id: 'q2',
    topic: 'Calculation Sequence',
    prompt: (
      <>
        Before computing &Delta;E for a conjugated polyene with <em>N</em> delocalized &pi;-electrons, which step must
        come first?
      </>
    ),
    options: [
      {
        key: 'A',
        text: (
          <>
            Plug n = N directly into E<sub>n</sub> = n<sup>2</sup>h<sup>2</sup>/(8m<sub>e</sub>L<sup>2</sup>)
          </>
        ),
      },
      {
        key: 'B',
        text: (
          <>
            Pair electrons (2 per level) to find n<sub>HOMO</sub> = N/2 and n<sub>LUMO</sub> = N/2 + 1
          </>
        ),
      },
      { key: 'C', text: 'Convert the wavelength λ into frequency ν = c/λ' },
      { key: 'D', text: 'Divide the box length L by the number of carbon atoms' },
    ],
    correct: 'B',
    explanation: (
      <>
        By the Pauli exclusion principle, each spatial 1D box level holds 2 electrons with opposite spins, so the
        highest occupied level is n<sub>HOMO</sub> = N/2 and the lowest unoccupied level is n<sub>LUMO</sub> = N/2 + 1.
        Skipping this step (e.g., using n = N) produces the wrong quantum factor (n<sub>LUMO</sub>
        <sup>2</sup> &minus; n<sub>HOMO</sub>
        <sup>2</sup>).
      </>
    ),
  },
  {
    id: 'q3',
    topic: '2D Symmetry Breaking',
    prompt: (
      <>
        Starting from a square 2D box (L<sub>x</sub> = L<sub>y</sub>), you slightly increase L<sub>y</sub> while keeping
        L<sub>x</sub> fixed. Between the formerly degenerate states (1,2) and (2,1), which one drops more in energy?
      </>
    ),
    options: [
      {
        key: 'A',
        text: (
          <>
            (1,2), because its larger quantum number n<sub>y</sub> = 2 sits over L<sub>y</sub>
            <sup>2</sup>
          </>
        ),
      },
      {
        key: 'B',
        text: (
          <>
            (2,1), because n<sub>x</sub> = 2 is larger along the fixed axis
          </>
        ),
      },
      {
        key: 'C',
        text: (
          <>
            Both drop equally because their sum n<sub>x</sub>
            <sup>2</sup> + n<sub>y</sub>
            <sup>2</sup> = 5 is identical
          </>
        ),
      },
      {
        key: 'D',
        text: (
          <>
            Neither changes; both remain degenerate at 5 E<sub>0</sub>
          </>
        ),
      },
    ],
    correct: 'A',
    explanation: (
      <>
        In E(n<sub>x</sub>,n<sub>y</sub>) = (h<sup>2</sup>/8m<sub>e</sub>)(n<sub>x</sub>
        <sup>2</sup>/L<sub>x</sub>
        <sup>2</sup> + n<sub>y</sub>
        <sup>2</sup>/L<sub>y</sub>
        <sup>2</sup>), enlarging L<sub>y</sub> reduces the y-term by a factor weighted by n<sub>y</sub>
        <sup>2</sup>. State (1,2) has n<sub>y</sub>
        <sup>2</sup> = 4 over L<sub>y</sub>
        <sup>2</sup> whereas (2,1) only has n<sub>y</sub>
        <sup>2</sup> = 1, so (1,2) drops much further in energy.
      </>
    ),
  },
  {
    id: 'q4',
    topic: '3D Sanity-Check Alarm',
    prompt: (
      <>
        For a 3D box with edges (1.00, 2.00, 3.00) nm, a student calculates E<sub>1,1,1</sub> = 5.20 &times; 10
        <sup>&minus;20</sup> J. How can you immediately spot an error without redoing the full sum?
      </>
    ),
    options: [
      { key: 'A', text: '3D box energies must always be negative because electrons are bound' },
      {
        key: 'B',
        text: (
          <>
            The shortest edge alone gives h<sup>2</sup>/(8m<sub>e</sub>&middot;1 nm<sup>2</sup>) ≈ 6.02 &times;
            10<sup>&minus;20</sup> J, and the 3D sum must strictly exceed it
          </>
        ),
      },
      {
        key: 'C',
        text: (
          <>
            E<sub>1,1,1</sub> must equal exactly 3 times the longest-edge 1D energy
          </>
        ),
      },
      { key: 'D', text: 'A rectangular box with unequal edges has zero ground-state energy' },
    ],
    correct: 'B',
    explanation: (
      <>
        Because E<sub>1,1,1</sub> = (h<sup>2</sup>/8m<sub>e</sub>)(1/L<sub>x</sub>
        <sup>2</sup> + 1/L<sub>y</sub>
        <sup>2</sup> + 1/L<sub>z</sub>
        <sup>2</sup>) sums three strictly positive terms, the total energy must strictly exceed the largest single
        term&mdash;the shortest-edge 1D energy (~6.02 &times; 10<sup>&minus;20</sup> J). Getting 5.20 &times; 10
        <sup>&minus;20</sup> J immediately exposes an arithmetic or unit mistake.
      </>
    ),
  },
  {
    id: 'q5',
    topic: 'Heisenberg Factor Diagnosis',
    prompt: (
      <>
        Your calculated minimum velocity uncertainty &Delta;v<sub>x,min</sub> is exactly twice as large as the reference
        lower bound. Which formula error most likely happened?
      </>
    ),
    options: [
      {
        key: 'A',
        text: (
          <>
            Converting millimeters to meters as 10<sup>&minus;2</sup> instead of 10<sup>&minus;3</sup>
          </>
        ),
      },
      { key: 'B', text: 'Squaring the particle mass m in the denominator' },
      { key: 'C', text: 'Using h/(2π) instead of h/(4π) in the Heisenberg relation' },
      { key: 'D', text: 'Forgetting to multiply by the speed of light c' },
    ],
    correct: 'C',
    explanation: (
      <>
        Heisenberg&rsquo;s uncertainty bound is &Delta;x&middot;&Delta;p<sub>x</sub> &ge; ℏ/2 = h/(4&pi;), not
        ℏ = h/(2&pi;). Writing 2&pi; instead of 4&pi; in the denominator omits a factor of 2, making &Delta;v
        <sub>x,min</sub> exactly twice as large as the true lower bound.
      </>
    ),
  },
  {
    id: 'q6',
    topic: 'De Broglie Target',
    prompt: (
      <>
        To cut a nonrelativistic electron&rsquo;s de Broglie wavelength &lambda; in half, by what factor must you
        increase the accelerating voltage <em>U</em>?
      </>
    ),
    options: [
      { key: 'A', text: 'Factor of √2 (≈ 1.41×)' },
      { key: 'B', text: 'Factor of 2' },
      { key: 'C', text: 'Factor of 4' },
      { key: 'D', text: 'Factor of 8' },
    ],
    correct: 'C',
    explanation: (
      <>
        Since E<sub>kin</sub> = eU = p<sup>2</sup>/(2m<sub>e</sub>), momentum scales as p ∝ &radic;U and de
        Broglie wavelength scales as &lambda; = h/p ∝ U<sup>&minus;1/2</sup>. To double momentum and cut &lambda;
        in half, the accelerating voltage U must increase by a factor of 2<sup>2</sup> = 4.
      </>
    ),
  },
];

export function Tab4Coach() {
  const [selected, setSelected] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [mastered, setMastered] = useState<Record<string, boolean>>({});

  const masteredCount = Object.values(mastered).filter(Boolean).length;

  const handlePick = (qid: string, opt: 'A' | 'B' | 'C' | 'D', correct: 'A' | 'B' | 'C' | 'D') => {
    setSelected((prev) => ({ ...prev, [qid]: opt }));
    if (opt === correct) {
      setMastered((prev) => ({ ...prev, [qid]: true }));
    }
  };

  const handleReset = () => {
    setSelected({});
    setMastered({});
  };

  const pillCls =
    masteredCount === QUIZ_QUESTIONS.length
      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
      : masteredCount > 0
        ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
        : 'bg-slate-100 border-slate-200 text-slate-800';

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Module 4 &middot; Scaling Intuition &amp; Error Detection</p>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 mt-0.5">
            Calculation Coach: 6 No-Calculator Sanity Checks
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Train formula anatomy, proportionality laws, and immediate error detection before reaching for a calculator.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            id="quiz-score-pill"
            className={`font-mono text-xs font-semibold px-3 py-1.5 rounded-full border whitespace-nowrap ${pillCls}`}
          >
            {masteredCount} / {QUIZ_QUESTIONS.length} mastered
          </span>
          <button
            id="btn-reset-quiz"
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Quiz
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {QUIZ_QUESTIONS.map((q, idx) => {
          const picked = selected[q.id];
          const isAnswered = Boolean(picked);
          const isCorrect = picked === q.correct;

          return (
            <article
              key={q.id}
              data-quiz-id={q.id}
              className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-700">
                    Check {idx + 1} &middot; {q.topic}
                  </span>
                  {mastered[q.id] ? (
                    <span className="font-mono text-[11px] font-semibold text-emerald-700">MASTERED ✓</span>
                  ) : isAnswered && !isCorrect ? (
                    <span className="font-mono text-[11px] font-semibold text-rose-700">RETRY</span>
                  ) : null}
                </div>

                <h3 className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-snug">{q.prompt}</h3>

                <div className="space-y-2" role="group" aria-label={`Choices for Check ${idx + 1}`}>
                  {q.options.map((opt) => {
                    const isPicked = picked === opt.key;
                    let cls =
                      'bg-slate-50/70 border-slate-200 text-slate-800 hover:bg-indigo-50/50 hover:border-indigo-300';
                    if (isPicked && opt.key === q.correct) {
                      cls = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                    } else if (isPicked && opt.key !== q.correct) {
                      cls = 'bg-rose-50 border-rose-300 text-rose-950 font-medium';
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        data-qid={q.id}
                        data-opt={opt.key}
                        onClick={() => handlePick(q.id, opt.key, q.correct)}
                        className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-start gap-2.5 ${cls}`}
                      >
                        <span
                          className={`font-mono text-xs font-bold shrink-0 mt-0.5 ${
                            isPicked && opt.key === q.correct
                              ? 'text-emerald-700'
                              : isPicked
                                ? 'text-rose-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {opt.key}.
                        </span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {isAnswered && (
                <div
                  className={`rounded-lg border px-3.5 py-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50/80 border-rose-200 text-rose-950'
                  }`}
                >
                  <strong className="font-semibold block mb-0.5">
                    {isCorrect ? 'Correct — solid physical intuition.' : `Not quite (${picked}). Try checking the scaling law:`}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
