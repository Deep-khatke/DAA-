import React from 'react';
import { AlgorithmResult } from '../../types';
import { Clock, Cpu, GitCommit, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface StatsCardProps {
  result: AlgorithmResult | null;
  isRunning?: boolean;
}

export const StatsCard: React.FC<StatsCardProps> = ({ result, isRunning }) => {
  if (!result && !isRunning) {
    return (
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-xl">
        <p className="text-xs text-slate-500 italic text-center py-4">
          Select an algorithm and click "Execute & Trace" to view real-time computational metrics.
        </p>
      </div>
    );
  }

  const isSuccess = result?.status === 'SUCCESS';
  const hasNegativeCycle = result?.status === 'NEGATIVE_CYCLE';
  const isNoPath = result?.status === 'NO_PATH';

  return (
    <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Header with status badge */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            {result?.algorithm}
          </h3>
          <p className="text-[11px] text-slate-400">{result?.problem_type}</p>
        </div>

        <div>
          {isSuccess && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Optimal
            </span>
          )}
          {hasNegativeCycle && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
              <AlertTriangle className="w-3.5 h-3.5" />
              Negative Cycle
            </span>
          )}
          {isNoPath && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <AlertTriangle className="w-3.5 h-3.5" />
              Unreachable
            </span>
          )}
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Total Cost / Optimal Distance */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 font-medium">Optimal Cost / Distance</span>
          <div className="text-lg font-black text-cyan-400 font-mono mt-1">
            {result?.total_cost !== undefined && result?.total_cost !== null
              ? result.total_cost.toFixed(1)
              : 'N/A'}
          </div>
        </div>

        {/* Execution Time */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Clock className="w-3 h-3 text-blue-400" />
            Execution Time
          </span>
          <div className="text-lg font-black text-white font-mono mt-1">
            {result?.execution_time_ms.toFixed(3)} <span className="text-xs text-slate-400">ms</span>
          </div>
        </div>

        {/* Visited / Explored Nodes */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <GitCommit className="w-3 h-3 text-emerald-400" />
            States Explored
          </span>
          <div className="text-lg font-black text-emerald-400 font-mono mt-1">
            {result?.nodes_visited_count ?? result?.states_computed ?? result?.expanded_nodes_count ?? 0}
          </div>
        </div>

        {/* Relaxations / Operations */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Cpu className="w-3 h-3 text-purple-400" />
            Operations / Relaxations
          </span>
          <div className="text-lg font-black text-purple-400 font-mono mt-1">
            {result?.relaxations_count ??
              result?.pruned_nodes_count ??
              result?.permutations_evaluated ??
              result?.matrix_updates_count ??
              0}
          </div>
        </div>
      </div>

      {/* Path Sequence Display */}
      {result?.path && result.path.length > 0 && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 font-semibold block mb-1">
            Reconstructed Path Sequence:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap font-mono text-xs">
            {result.path.map((node, i) => (
              <React.Fragment key={i}>
                <span className="px-2 py-0.5 rounded bg-blue-600/20 text-cyan-300 font-bold border border-blue-500/30">
                  {node}
                </span>
                {i < (result.path?.length || 0) - 1 && (
                  <span className="text-slate-500 font-bold">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Tour Sequence Display for TSP */}
      {result?.tour && result.tour.length > 0 && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <span className="text-[11px] text-slate-400 font-semibold block mb-1">
            Optimal TSP Tour Sequence:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap font-mono text-xs">
            {result.tour.map((city, i) => (
              <React.Fragment key={i}>
                <span className="px-2 py-0.5 rounded bg-purple-600/20 text-purple-300 font-bold border border-purple-500/30">
                  {city}
                </span>
                {i < (result.tour?.length || 0) - 1 && (
                  <span className="text-slate-500 font-bold">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Theoretical Complexity Footer */}
      {result?.theoretical_complexity && (
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Time Complexity:</span>
            <span className="text-slate-200 font-mono font-semibold">
              {result.theoretical_complexity.time}
            </span>
          </div>
          <div>
            <span>Space:</span>
            <span className="text-slate-200 font-mono font-semibold ml-1">
              {result.theoretical_complexity.space}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
