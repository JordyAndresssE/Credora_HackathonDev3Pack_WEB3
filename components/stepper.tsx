// ============================================
// Credora - Stepper / Progress Component
// ============================================

import { CheckCircle } from "lucide-react";

export interface Step {
  id: number;
  label: string;
  description?: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number; // 1-indexed
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <div className="w-full">
      {/* Desktop stepper */}
      <div className="hidden sm:flex items-center">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="flex items-center flex-1">
              {/* Step bubble */}
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    isCompleted
                      ? "border-emerald-500 bg-emerald-500"
                      : isActive
                      ? "border-blue-600 bg-blue-50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle className="h-4 w-4 text-white" />
                  ) : (
                    <span
                      className={`text-xs font-bold ${
                        isActive ? "text-blue-700" : "text-slate-500"
                      }`}
                    >
                      {step.id}
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1.5 text-[10px] font-medium whitespace-nowrap ${
                    isActive
                      ? "text-blue-700"
                      : isCompleted
                      ? "text-emerald-600"
                      : "text-slate-500"
                  }`}
                >
                  {step.label}
                </p>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div
                  className={`flex-1 h-0.5 mx-2 transition-colors duration-300 ${
                    isCompleted ? "bg-emerald-500/50" : "bg-slate-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile stepper: just show "Step X of N" */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-slate-900">
            Step {currentStep} of {steps.length}:{" "}
            <span className="text-blue-700">
              {steps.find((s) => s.id === currentStep)?.label}
            </span>
          </p>
          <span className="text-xs text-slate-500">
            {Math.round(((currentStep - 1) / steps.length) * 100)}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-slate-900 transition-all duration-500"
            style={{
              width: `${((currentStep - 1) / steps.length) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
