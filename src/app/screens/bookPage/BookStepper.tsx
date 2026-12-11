// BOOK STEPPER: 5 qadam. Tugallangan qadamlar bosiladi (orqaga qaytib o'zgartirish), keyingilari o'chiq.
// Telefonda ixcham: faqat raqamlar + joriy qadam nomi (css/booking.css).
import React from "react";
import { BOOK_STEPS, BOOK_STEP_LABELS, BookSelection, BookStep, firstIncompleteStep } from "../../../lib/booking";

interface BookStepperProps {
  step: BookStep;
  selection: BookSelection;
  onStepClick: (step: BookStep) => void;
}

export default function BookStepper({ step, selection, onStepClick }: BookStepperProps) {
  const current = BOOK_STEPS.indexOf(step);
  const reachable = BOOK_STEPS.indexOf(firstIncompleteStep(selection));

  return (
    <nav aria-label="Booking steps" className="pf-steps">
      <p className="pf-steps-mobile" aria-hidden="true">
        Step {current + 1} of {BOOK_STEPS.length} · <strong>{BOOK_STEP_LABELS[step]}</strong>
      </p>
      <ol>
        {BOOK_STEPS.map((s, i) => {
          const state = i === current ? "current" : i < current || i <= reachable ? "done" : "todo";
          return (
            <li key={s} className={`pf-steps-item is-${state}`}>
              <button
                type="button"
                onClick={() => onStepClick(s)}
                disabled={i > reachable || i === current}
                aria-current={i === current ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${BOOK_STEP_LABELS[s]}${i < current ? " (done)" : ""}`}
              >
                <span className="pf-steps-dot" aria-hidden="true">
                  {i < current ? "✓" : i + 1}
                </span>
                <span className="pf-steps-label">{BOOK_STEP_LABELS[s]}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
