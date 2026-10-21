import React, { useEffect, useState } from 'react';
import { OverviewStats } from '../types';
import { fetchOverviewStats } from '../services/api';
import {
  Compass,
  Cpu,
  Zap,
  Activity,
  GitFork,
  ArrowRight,
  ShieldCheck,
  Flame,
  CheckCircle2,
  Navigation,
  Siren,
  Truck,
  AlertOctagon
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (tab: string, scenarioId?: string, algorithm?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverviewStats()
      .then((data) => setStats(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const algorithmCards = [
    {
      id: 'dijkstra',
      name: "Dijkstra's Algorithm",
      category: 'Single-Source Shortest Path',
      time: 'O((V + E) log V)',
      space: 'O(V + E)',
      optimal: true,
      badge: 'Greedy Min-Heap',
      color: 'from-blue-500/20 to-blue-600/5',
      border: 'border-blue-500/30',
      description: 'Determines shortest paths from a single source on graphs with non-negative edge weights using priority queue edge relaxation.'
    },
    {
      id: 'bellman_ford',
      name: 'Bellman-Ford Algorithm',
      category: 'Single-Source (Negative Weights)',
      time: 'O(V · E)',
      space: 'O(V)',
      optimal: true,
      badge: 'Dynamic Relaxation',
      color: 'from-emerald-500/20 to-emerald-600/5',
      border: 'border-emerald-500/30',
      description: 'Relaxes all edges V-1 times; guarantees shortest path even with negative edges and detects negative weight cycles.'
    },
    {
      id: 'floyd_warshall',
      name: 'Floyd-Warshall Algorithm',
      category: 'All-Pairs Shortest Path',
      time: 'O(V³)',
      space: 'O(V²)',
      optimal: true,
      badge: 'Matrix DP',
      color: 'from-purple-500/20 to-purple-600/5',
      border: 'border-purple-500/30',
      description: 'Computes shortest paths between every pair of vertices in a weighted graph via dynamic programming over intermediate nodes.'
    },
    {
      id: 'astar',
      name: 'A* Heuristic Search',
      category: 'Informed Path Search',
      time: 'O((V + E) log V) [Admissible]',
      space: 'O(V)',
      optimal: true,
      badge: 'f(n) = g(n) + h(n)',
      color: 'from-cyan-500/20 to-cyan-600/5',
      border: 'border-cyan-500/30',
      description: 'Directs search toward the target using admissible heuristics (Euclidean, Manhattan), pruning unpromising branches.'
    },
    {
      id: 'held_karp',
      name: 'Held-Karp Dynamic Programming',
      category: 'Traveling Salesperson (TSP)',
      time: 'O(n² · 2ⁿ)',
      space: 'O(n · 2ⁿ)',
      optimal: true,
      badge: 'Bitmask DP',
      color: 'from-indigo-500/20 to-indigo-600/5',
      border: 'border-indigo-500/30',
      description: 'Solves the Traveling Salesperson Problem optimally by storing subproblem answers over city subset bitmasks.'
    },
    {
      id: 'branch_and_bound',
      name: 'Branch-and-Bound TSP',
      category: 'Combinatorial Optimization',
      time: 'O(n!) worst / Heavily Pruned',
      space: 'O(n · b)',
      optimal: true,
      badge: 'State-Space Tree',
      color: 'from-amber-500/20 to-amber-600/5',
      border: 'border-amber-500/30',
      description: 'Systematically explores a state-space tree, using a mathematically rigorous lower bound to prune sub-optimal branches.'
    }
  ];

  const scenarios = [
    {
      id: 'city_navigation',
      title: 'City Road Navigation',
      description: 'Urban grid with high-speed avenues, intersections, and multi-objective routing.',
      icon: Navigation,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/30'
    },
    {
      id: 'emergency_routing',
      title: 'Emergency Vehicle Dispatch',
      description: 'Simulates hospital dispatch with real-time road closures and dynamic travel times.',
      icon: Siren,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
    },
    {
      id: 'delivery_tsp',
      title: 'Logistics Delivery TSP',
      description: 'Central distribution hub routing across retail stops comparing Held-Karp and B&B.',
      icon: Truck,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/30'
    },
    {
      id: 'negative_weights',
      title: 'Negative Weight Analysis',
      description: 'Demonstrates why greedy Dijkstra fails on negative edges while Bellman-Ford succeeds.',
      icon: AlertOctagon,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
    }
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner */}
      <div className="relative rounded-3xl p-8 overflow-hidden bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/50 border border-slate-800 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-cyan-400 border border-blue-500/30">
            <Zap className="w-3.5 h-3.5" />
            Design & Analysis of Algorithms Project Platform
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Intelligent Route Optimization & Complexity Analysis
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            RouteX explores shortest paths, dynamic programming, and combinatorial optimization.
            Compare Dijkstra, Bellman-Ford, Floyd-Warshall, A*, Held-Karp DP, and Branch-and-Bound
            with step-by-step mathematical execution traces and empirical benchmarking.
          </p>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('simulator')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 cursor-pointer transition-all duration-200"
            >
              <GitFork className="w-4 h-4" />
              Launch Route Simulator
            </button>
            <button
              onClick={() => onNavigate('arena')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 cursor-pointer transition-all duration-200"
            >
              Algorithm Arena
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Top Telemetry KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase">Algorithms Engine</span>
            <Cpu className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono mt-2">
            {stats ? stats.algorithms_implemented : '7'}
          </div>
          <p className="text-[11px] text-cyan-400 mt-1 font-medium">All Hand-Crafted in Python</p>
        </div>

        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase">Active Topology</span>
            <GitFork className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono mt-2">
            {stats ? `${stats.default_graph.nodes}V / ${stats.default_graph.edges}E` : '6V / 9E'}
          </div>
          <p className="text-[11px] text-emerald-400 mt-1 font-medium">
            Density: {stats ? `${(stats.default_graph.density * 100).toFixed(0)}%` : '60%'}
          </p>
        </div>

        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase">Fastest Shortest Path</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg sm:text-xl font-black text-amber-300 font-mono mt-2 truncate">
            A* Search
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Euclidean heuristic guided</p>
        </div>

        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase">Experiments</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono mt-2">
            {stats ? stats.experiments_conducted : 12}+
          </div>
          <p className="text-[11px] text-purple-400 mt-1 font-medium">Recorded in SQLite</p>
        </div>
      </div>

      {/* Algorithm Overview Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Implemented Algorithm Suite</h2>
            <p className="text-xs text-slate-400">
              Clear distinction between single-source, all-pairs, and multi-destination TSP optimization
            </p>
          </div>
          <button
            onClick={() => onNavigate('explorer')}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold cursor-pointer"
          >
            Algorithm Explorer
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {algorithmCards.map((algo) => (
            <div
              key={algo.id}
              className={`bg-gradient-to-b ${algo.color} bg-[#0f172a]/80 backdrop-blur-sm border ${algo.border} rounded-2xl p-5 shadow-xl flex flex-col justify-between hover:border-blue-500/60 transition-all duration-200 group`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-900/90 text-cyan-300 border border-slate-700">
                    {algo.badge}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Optimal
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {algo.name}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">{algo.category}</p>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{algo.description}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div>
                    <span className="text-slate-500 block">Time:</span>
                    <span className="text-slate-200 font-bold">{algo.time}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Space:</span>
                    <span className="text-slate-200 font-bold">{algo.space}</span>
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('simulator', undefined, algo.id)}
                  className="w-full py-2 rounded-xl bg-slate-800/90 hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-semibold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Simulate {algo.name.split(' ')[0]}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Predefined Dynamic Scenarios */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Interactive Scenarios</h2>
          <p className="text-xs text-slate-400">
            Real-world inspired network structures for immediate exploration
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {scenarios.map((sc) => {
            const Icon = sc.icon;
            return (
              <div
                key={sc.id}
                onClick={() => onNavigate('simulator', sc.id)}
                className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 hover:border-blue-500/50 cursor-pointer transition-all duration-200 group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className={`p-2.5 rounded-xl w-fit border ${sc.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {sc.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{sc.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-cyan-400 group-hover:translate-x-1 transition-transform">
                  <span>Load Scenario</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
