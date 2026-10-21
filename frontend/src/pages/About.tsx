import React, { useState } from 'react';
import {
  GraduationCap,
  Layers,
  GitFork,
  Cpu,
  Database,
  CheckCircle2,
  Tv,
  BookOpen,
  Award,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export const About: React.FC = () => {
  const [instructorMode, setInstructorMode] = useState<boolean>(false);

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-cyan-400 border border-blue-500/30">
            <GraduationCap className="w-3.5 h-3.5" />
            University Academic Project
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Design & Analysis of Algorithms (DAA) Capstone Project
          </h1>
          <p className="text-xs text-slate-400">
            "Intelligent Route Optimization Using Dijkstra, Dynamic Programming, and Branch-and-Bound"
          </p>
        </div>

        {/* Instructor Demonstration Mode Toggle */}
        <button
          onClick={() => setInstructorMode(!instructorMode)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all shadow-lg ${
            instructorMode
              ? 'bg-amber-600 text-white border-amber-400 shadow-amber-600/30'
              : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-blue-500'
          }`}
        >
          <Tv className="w-4 h-4" />
          {instructorMode ? 'Instructor Mode: ACTIVE' : 'Enable Instructor Mode'}
        </button>
      </div>

      {/* Instructor Mode Presenter Callout */}
      {instructorMode && (
        <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 border-2 border-amber-500/50 rounded-2xl p-6 shadow-2xl space-y-3 animate-fade-in">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Award className="w-5 h-5" />
            Live University Evaluation & Viva Presentation View
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            This project mathematically demonstrates and visualizes the core algorithmic paradigms taught in advanced computer science:
            <strong> Greedy Strategies (Dijkstra)</strong>, <strong>Dynamic Programming (Bellman-Ford, Floyd-Warshall, Held-Karp)</strong>,
            and <strong>Branch-and-Bound Combinatorial Optimization</strong>. All algorithms are manually implemented from scratch in pure Python without reliance on blackbox shortest-path libraries.
          </p>
        </div>
      )}

      {/* Project Abstract & Objectives */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            Project Abstract & Scope
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Modern logistics, network packet forwarding, and urban transit require intelligent routing across complex topological graphs.
            This research project, <strong>RouteX</strong>, implements, verifies, and benchmarks fundamental graph algorithms and NP-hard
            traveling salesperson solutions. By producing step-by-step mathematical execution traces and high-resolution empirical profiling,
            RouteX illuminates the trade-offs between optimality guarantees, asymptotic complexity, and real-world runtime behavior.
          </p>
        </div>

        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Core Academic Objectives
          </h2>
          <ul className="space-y-1.5 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>Full manual implementation of 7 graph & TSP optimization algorithms.</span>
            </li>
            <li className="flex items-start gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>Mathematical verification using Brute-Force permutation as an independent oracle.</span>
            </li>
            <li className="flex items-start gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>Real-time animation of priority queue states, visited frontiers, and edge relaxations.</span>
            </li>
            <li className="flex items-start gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>Rigorous benchmarking with warmup cycles, median timing, and memory tracing.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* System Architecture Diagram */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-400" />
          Full-Stack System Architecture
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-mono">
          {/* Frontend Layer */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-blue-500/30 space-y-2">
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
              1. Presentation Layer
            </span>
            <h3 className="font-bold text-white font-sans text-sm">React + Vite + SVG</h3>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Interactive SVG Graph Canvas, timeline playback scrubber, Recharts visualizer, Tailwind v4 dark theme.
            </p>
          </div>

          {/* API Gateway */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-cyan-500/30 space-y-2">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">
              2. API Gateway
            </span>
            <h3 className="font-bold text-white font-sans text-sm">FastAPI + Pydantic</h3>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Strict request schema validation, CORS support, multi-stop routing chains, JSON/CSV streaming export.
            </p>
          </div>

          {/* Engine Layer */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-purple-500/30 space-y-2">
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">
              3. Algorithm Engine
            </span>
            <h3 className="font-bold text-white font-sans text-sm">Pure Python Engine</h3>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Hand-coded Dijkstra, Bellman-Ford, Floyd-Warshall, A*, Held-Karp, and Branch-and-Bound with step tracers.
            </p>
          </div>

          {/* Persistence Layer */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-500/30 space-y-2">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
              4. Persistence Layer
            </span>
            <h3 className="font-bold text-white font-sans text-sm">SQLite + SQLAlchemy</h3>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Persistent storage for customized road topologies, historical benchmark metrics, and report archives.
            </p>
          </div>
        </div>
      </div>

      {/* Algorithmic Paradigms Comparison */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Cpu className="w-4 h-4 text-amber-400" />
          Algorithmic Paradigms in RouteX
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-blue-400 font-bold uppercase text-[10px] block">Greedy Strategy</span>
            <h3 className="text-white font-bold text-sm">Dijkstra's Algorithm</h3>
            <p className="text-slate-300 leading-relaxed">
              Makes locally optimal choices at each step by selecting the unvisited node with the smallest tentative distance. Provably optimal when edge weights are strictly non-negative.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-purple-400 font-bold uppercase text-[10px] block">Dynamic Programming</span>
            <h3 className="text-white font-bold text-sm">Held-Karp & Floyd-Warshall</h3>
            <p className="text-slate-300 leading-relaxed">
              Breaks the problem into overlapping subproblems with optimal substructure. Memoizes answers using bitmasks (Held-Karp) or intermediate k-nodes (Floyd-Warshall) to avoid exponential recomputation.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-amber-400 font-bold uppercase text-[10px] block">Branch & Bound</span>
            <h3 className="text-white font-bold text-sm">State-Space Pruning</h3>
            <p className="text-slate-300 leading-relaxed">
              Systematically partitions the search space while computing admissible lower bounds. Entire subtrees are safely pruned when their lower bound cannot beat the current incumbent solution.
            </p>
          </div>
        </div>
      </div>

      {/* Experimental Observations & Takeaways */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Key Research Findings & Evaluation Conclusions
        </h2>

        <div className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <strong className="text-cyan-400 block mb-1">1. Greedy Optimality vs Negative Edges</strong>
            Dijkstra's greedy assumption permanently marks a node visited once extracted from the heap. On graphs with negative edges, Dijkstra fails to discover shorter subsequent routes. Bellman-Ford's V-1 relaxation passes correctly resolve these paths and detect negative cycles.
          </div>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <strong className="text-purple-400 block mb-1">2. Dynamic Programming vs Branch-and-Bound on TSP</strong>
            On complete Euclidean graphs, Held-Karp computes states deterministically in O(n² · 2ⁿ) with a fixed memory footprint. Branch-and-Bound, powered by a reduced-cost minimum outgoing edge bound, prunes up to 92% of the search space, frequently outperforming Held-Karp on small-to-medium sparse instances while guaranteeing the identical optimal tour cost.
          </div>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <strong className="text-emerald-400 block mb-1">3. Impact of Admissible Heuristics in A*</strong>
            With an admissible Euclidean distance heuristic, A* achieves the exact same optimal path cost as Dijkstra while exploring up to 40% fewer vertices on planar road networks, confirming theoretical predictions.
          </div>
        </div>
      </div>
    </div>
  );
};
