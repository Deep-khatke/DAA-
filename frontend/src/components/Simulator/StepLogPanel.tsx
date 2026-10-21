import React, { useRef, useEffect } from 'react';
import { ExecutionStep } from '../../types';
import { Terminal, Layers, ArrowRight } from 'lucide-react';

interface StepLogPanelProps {
  steps: ExecutionStep[];
  currentStepIndex: number;
  onSelectStep?: (index: number) => void;
}

export const StepLogPanel: React.FC<StepLogPanelProps> = ({
  steps,
  currentStepIndex,
  onSelectStep
}) => {
  const activeLogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeLogRef.current) {
      activeLogRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentStepIndex]);

  const currentStep = steps[currentStepIndex];

  return (
    <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl flex flex-col h-[400px] shadow-xl overflow-hidden">
      {/* Panel Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Algorithm Execution Trace
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Step {steps.length > 0 ? currentStepIndex + 1 : 0} of {steps.length}
        </span>
      </div>

      {/* Step Description Highlight Box */}
      {currentStep && (
        <div className="p-3 bg-blue-950/20 border-b border-blue-900/30">
          <div className="flex items-start gap-2">
            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-cyan-400 font-mono text-[10px] font-bold shrink-0 mt-0.5">
              STEP {currentStep.step_number}
            </span>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              {currentStep.description}
            </p>
          </div>

          {/* Priority Queue / Heap State Snapshot */}
          {currentStep.priority_queue && currentStep.priority_queue.length > 0 && (
            <div className="mt-2 pt-2 border-t border-blue-900/20 flex items-center gap-2 flex-wrap">
              <span className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                <Layers className="w-3 h-3 text-indigo-400" />
                Min-Heap:
              </span>
              {currentStep.priority_queue.slice(0, 6).map((item, idx) => (
                <div
                  key={idx}
                  className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[10px] font-mono text-slate-300 flex items-center gap-1"
                >
                  <span className="text-cyan-400 font-bold">{item.node}</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-amber-400">
                    {item.dist !== undefined ? item.dist.toFixed(1) : item.f !== undefined ? item.f.toFixed(1) : ''}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Branch and Bound / TSP Lower Bound Highlights */}
          {currentStep.lower_bound !== undefined && (
            <div className="mt-2 pt-2 border-t border-blue-900/20 flex items-center gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-400 text-[11px]">Lower Bound: </span>
                <span className="text-amber-400 font-bold">{currentStep.lower_bound.toFixed(1)}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Incumbent Best: </span>
                <span className="text-emerald-400 font-bold">
                  {typeof currentStep.incumbent_cost === 'number'
                    ? currentStep.incumbent_cost.toFixed(1)
                    : currentStep.incumbent_cost}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Scrollable Step History Log */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
        {steps.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-500 italic p-4 text-center">
            Run an algorithm to inspect the step-by-step mathematical trace and heap transitions.
          </div>
        ) : (
          steps.map((step, idx) => {
            const isCurrent = idx === currentStepIndex;
            return (
              <div
                key={step.step_number || idx}
                ref={isCurrent ? activeLogRef : null}
                onClick={() => onSelectStep && onSelectStep(idx)}
                className={`p-2 rounded-lg text-xs transition-all duration-150 cursor-pointer flex items-start gap-2 ${
                  isCurrent
                    ? 'bg-blue-600/20 border border-blue-500/40 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <span className="font-mono text-[10px] text-slate-500 shrink-0 w-8">
                  #{step.step_number}
                </span>
                <span className="flex-1 line-clamp-2 leading-relaxed">
                  {step.description}
                </span>
                {isCurrent && (
                  <ArrowRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
