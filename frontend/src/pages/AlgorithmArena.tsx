import React, { useState, useEffect } from 'react';
import { GraphData, ComparisonResult, AlgorithmResult } from '../types';
import { fetchScenario, compareAlgorithms } from '../services/api';
import confetti from 'canvas-confetti';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import {
  Swords,
  Trophy,
  Zap,
  Play,
  Clock,
  Cpu,
  GitCommit,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
  Flag
} from 'lucide-react';

export const AlgorithmArena: React.FC = () => {
  const [problemType, setProblemType] = useState<'shortest_path' | 'tsp'>('shortest_path');
  const [graph, setGraph] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningComparison, setRunningComparison] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);

  // Selected algorithms to compare
  const [selectedAlgos, setSelectedAlgos] = useState<string[]>([
    'Dijkstra',
    'Bellman-Ford',
    'A*'
  ]);

  // Race Mode Animation Progress (0 to 100)
  const [raceProgress, setRaceProgress] = useState<Record<string, number>>({});
  const [isRacing, setIsRacing] = useState(false);

  // Load appropriate default scenario based on problem type
  useEffect(() => {
    setLoading(true);
    const scenarioId = problemType === 'shortest_path' ? 'city_navigation' : 'delivery_tsp';
    fetchScenario(scenarioId)
      .then((g) => {
        setGraph(g);
        setComparisonResult(null);
        setRaceProgress({});
        if (problemType === 'shortest_path') {
          setSelectedAlgos(['Dijkstra', 'Bellman-Ford', 'A*']);
        } else {
          setSelectedAlgos(['Held-Karp', 'Branch-and-Bound', 'Brute Force']);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [problemType]);

  // Toggle algorithm selection
  const handleToggleAlgo = (algo: string) => {
    if (selectedAlgos.includes(algo)) {
      if (selectedAlgos.length > 1) {
        setSelectedAlgos(selectedAlgos.filter((a) => a !== algo));
      }
    } else {
      setSelectedAlgos([...selectedAlgos, algo]);
    }
  };

  // Run Side-by-Side Comparison
  const handleRunComparison = async () => {
    if (!graph || selectedAlgos.length === 0) return;
    setRunningComparison(true);
    setIsRacing(true);

    // Initialize race progress
    const initialProgress: Record<string, number> = {};
    selectedAlgos.forEach((a) => (initialProgress[a] = 10));
    setRaceProgress(initialProgress);

    // Animate race progress bar simulation
    const raceInterval = setInterval(() => {
      setRaceProgress((prev) => {
        const next = { ...prev };
        selectedAlgos.forEach((a) => {
          if (next[a] < 90) {
            next[a] += Math.floor(Math.random() * 25);
          }
        });
        return next;
      });
    }, 120);

    try {
      const isTsp = problemType === 'tsp';
      const source = !isTsp ? graph.nodes[0]?.id : undefined;
      const target = !isTsp ? graph.nodes[graph.nodes.length - 1]?.id : undefined;
      const cities = isTsp ? graph.nodes.map((n) => n.id) : undefined;

      const res = await compareAlgorithms({
        graph,
        problem_type: problemType,
        algorithms: selectedAlgos,
        source,
        target,
        cities,
        heuristic: 'euclidean',
        weight_attribute: 'weight'
      });

      clearInterval(raceInterval);

      // Finish race progress
      const finalProgress: Record<string, number> = {};
      selectedAlgos.forEach((a) => (finalProgress[a] = 100));
      setRaceProgress(finalProgress);
      setIsRacing(false);
      setComparisonResult(res);

      // Celebrate with confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      clearInterval(raceInterval);
      setIsRacing(false);
      alert(`Comparison Error: ${err.message}`);
    } finally {
      setRunningComparison(false);
    }
  };

  // Prepare chart data for Recharts
  const chartData = comparisonResult
    ? Object.entries(comparisonResult.results).map(([algo, res]) => ({
        name: algo,
        timeMs: Number(res.execution_time_ms.toFixed(3)),
        states:
          res.nodes_visited_count ??
          res.states_computed ??
          res.expanded_nodes_count ??
          res.permutations_evaluated ??
          0,
        cost: res.total_cost || 0
      }))
    : [];

  const fastestAlgo = comparisonResult?.fastest_algorithm;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Swords className="w-3.5 h-3.5" />
            Competitive Algorithm Arena
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Side-by-Side Performance Comparison & Race Mode
          </h1>
          <p className="text-xs text-slate-400">
            Execute multiple algorithms simultaneously on identical input topologies to benchmark execution time, search space exploration, and memory.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-1 shrink-0">
          <button
            onClick={() => setProblemType('shortest_path')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              problemType === 'shortest_path'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Shortest Path Arena
          </button>
          <button
            onClick={() => setProblemType('tsp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              problemType === 'tsp'
                ? 'bg-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Multi-Stop TSP Arena
          </button>
        </div>
      </div>

      {/* Arena Configuration Bar */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          {/* Algorithms Checkbox Selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400 font-semibold uppercase">Contenders:</span>
            {(problemType === 'shortest_path'
              ? ['Dijkstra', 'Bellman-Ford', 'A*', 'Floyd-Warshall']
              : ['Held-Karp', 'Branch-and-Bound', 'Brute Force']
            ).map((algo) => {
              const isSelected = selectedAlgos.includes(algo);
              return (
                <button
                  key={algo}
                  onClick={() => handleToggleAlgo(algo)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-blue-600/20 text-cyan-300 border-blue-500/50 shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${isSelected ? 'bg-cyan-400' : 'bg-slate-600'}`}
                  />
                  {algo}
                </button>
              );
            })}
          </div>

          {/* Run Action */}
          <button
            onClick={handleRunComparison}
            disabled={runningComparison || selectedAlgos.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 cursor-pointer transition-all disabled:opacity-50"
          >
            {runningComparison ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Zap className="w-4 h-4 fill-white" />
            )}
            {runningComparison ? 'Racing in Sandbox...' : 'Start Algorithm Race'}
          </button>
        </div>
      </div>

      {/* Race Mode Progress Bars */}
      {isRacing && (
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Flag className="w-4 h-4 text-cyan-400 animate-pulse" />
              Live Race Progress
            </h3>
            <span className="text-xs font-mono text-cyan-400 animate-pulse">Running in sandbox...</span>
          </div>

          <div className="space-y-3">
            {selectedAlgos.map((algo) => {
              const progress = Math.min(100, raceProgress[algo] || 0);
              return (
                <div key={algo} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{algo}</span>
                    <span className="text-cyan-400 font-mono">{progress}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Comparison Results Grid */}
      {comparisonResult && (
        <div className="space-y-6">
          {/* Winner Banner */}
          {fastestAlgo && (
            <div className="bg-gradient-to-r from-emerald-950/40 via-slate-900 to-blue-950/40 border border-emerald-500/40 rounded-2xl p-5 shadow-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 shadow-md">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Winner: <span className="text-emerald-400">{fastestAlgo}</span>
                  </h3>
                  <p className="text-xs text-slate-300">
                    Completed with the lowest wall-clock execution time (
                    {comparisonResult.results[fastestAlgo]?.execution_time_ms.toFixed(3)}ms) while maintaining 100% mathematical optimality.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Cards Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(comparisonResult.results).map(([algo, res]) => {
              const isWinner = algo === fastestAlgo;
              return (
                <div
                  key={algo}
                  className={`bg-[#0f172a]/90 backdrop-blur-md rounded-2xl p-5 border shadow-xl flex flex-col justify-between transition-all duration-200 ${
                    isWinner
                      ? 'border-emerald-500/50 bg-emerald-950/10 shadow-emerald-500/5'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-white">{algo}</h3>
                      {isWinner ? (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          <Trophy className="w-3.5 h-3.5" />
                          Fastest
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono text-slate-400">Contender</span>
                      )}
                    </div>

                    <div className="space-y-2 pt-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Execution Time:</span>
                        <span className="font-mono font-bold text-white">
                          {res.execution_time_ms.toFixed(3)} ms
                        </span>
                      </div>

                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Optimal Cost / Distance:</span>
                        <span className="font-mono font-bold text-cyan-400">
                          {res.total_cost !== null && res.total_cost !== undefined
                            ? res.total_cost.toFixed(1)
                            : 'N/A'}
                        </span>
                      </div>

                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">States Explored:</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {res.nodes_visited_count ??
                            res.states_computed ??
                            res.expanded_nodes_count ??
                            res.permutations_evaluated ??
                            0}
                        </span>
                      </div>

                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Operations / Relaxations:</span>
                        <span className="font-mono font-bold text-purple-400">
                          {res.relaxations_count ??
                            res.pruned_nodes_count ??
                            res.permutations_evaluated ??
                            res.matrix_updates_count ??
                            0}
                        </span>
                      </div>

                      {res.pruning_percentage !== undefined && (
                        <div className="flex justify-between py-1 border-b border-slate-800">
                          <span className="text-slate-400">Pruning Efficiency:</span>
                          <span className="font-mono font-bold text-amber-400">
                            {res.pruning_percentage}% pruned
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800 text-[11px] text-slate-400">
                    <span className="block font-semibold text-slate-300 mb-0.5">
                      Theoretical Complexity:
                    </span>
                    <span className="font-mono text-cyan-300">
                      {res.theoretical_complexity.time}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Comparative Bar Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Execution Time */}
            <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" />
                Execution Time Comparison (ms — lower is faster)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '0.75rem',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="timeMs" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.name === fastestAlgo ? '#10b981' : '#3b82f6'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: States Explored */}
            <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <GitCommit className="w-4 h-4 text-purple-400" />
                Explored Search Space / Visited Nodes
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '0.75rem',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="states" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
