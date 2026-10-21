import React, { useState } from 'react';
import { BenchmarkResponse } from '../types';
import { runBenchmark, exportBenchmarkCsv } from '../services/api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  FlaskConical,
  Play,
  Download,
  FileSpreadsheet,
  Clock,
  Cpu,
  HardDrive,
  Scale,
  Sparkles,
  ShieldAlert
} from 'lucide-react';

export const BenchmarkLab: React.FC = () => {
  const [category, setCategory] = useState<'shortest_path' | 'tsp'>('shortest_path');
  const [selectedAlgos, setSelectedAlgos] = useState<string[]>([
    'Dijkstra',
    'Bellman-Ford',
    'A*'
  ]);
  const [repetitions, setRepetitions] = useState<number>(3);
  const [density, setDensity] = useState<number>(0.35);
  const [graphType, setGraphType] = useState<string>('geometric');
  const [seed, setSeed] = useState<number>(42);
  const [scaleType, setScaleType] = useState<'linear' | 'log'>('linear');

  // Input size sets
  const [spSizes, setSpSizes] = useState<number[]>([10, 20, 30, 40, 50, 75]);
  const [tspSizes, setTspSizes] = useState<number[]>([5, 6, 7, 8, 9, 10, 11]);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [benchmarkResult, setBenchmarkResult] = useState<BenchmarkResponse | null>(null);

  // Switch category defaults
  const handleCategoryChange = (newCat: 'shortest_path' | 'tsp') => {
    setCategory(newCat);
    setBenchmarkResult(null);
    if (newCat === 'shortest_path') {
      setSelectedAlgos(['Dijkstra', 'Bellman-Ford', 'A*']);
    } else {
      setSelectedAlgos(['Held-Karp', 'Branch-and-Bound']);
    }
  };

  const handleToggleAlgo = (algo: string) => {
    if (selectedAlgos.includes(algo)) {
      if (selectedAlgos.length > 1) {
        setSelectedAlgos(selectedAlgos.filter((a) => a !== algo));
      }
    } else {
      setSelectedAlgos([...selectedAlgos, algo]);
    }
  };

  const handleRunBenchmark = async () => {
    setIsRunning(true);
    try {
      const inputSizes = category === 'shortest_path' ? spSizes : tspSizes;
      const res = await runBenchmark({
        category,
        algorithms: selectedAlgos,
        input_sizes: inputSizes,
        repetitions,
        density,
        graph_type: graphType,
        seed
      });
      setBenchmarkResult(res);
    } catch (err: any) {
      alert(`Benchmark Error: ${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleDownloadCsv = async () => {
    if (!benchmarkResult) return;
    try {
      const blob = await exportBenchmarkCsv(benchmarkResult);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `routex_${category}_benchmark.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDownloadJson = () => {
    if (!benchmarkResult) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(benchmarkResult, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `routex_${category}_benchmark.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Prepare chart series data
  const timeChartData = benchmarkResult
    ? benchmarkResult.input_sizes.map((size, idx) => {
        const point: any = { size };
        benchmarkResult.series.forEach((s) => {
          point[s.algorithm] = s.times_ms[idx];
        });
        return point;
      })
    : [];

  const opsChartData = benchmarkResult
    ? benchmarkResult.input_sizes.map((size, idx) => {
        const point: any = { size };
        benchmarkResult.series.forEach((s) => {
          point[s.algorithm] = s.operations[idx];
        });
        return point;
      })
    : [];

  const memChartData = benchmarkResult
    ? benchmarkResult.input_sizes.map((size, idx) => {
        const point: any = { size };
        benchmarkResult.series.forEach((s) => {
          point[s.algorithm] = s.memory_kb[idx];
        });
        return point;
      })
    : [];

  const algoColors: Record<string, string> = {
    Dijkstra: '#3b82f6',
    'Bellman-Ford': '#10b981',
    'Floyd-Warshall': '#ec4899',
    'A*': '#06b6d4',
    'Held-Karp': '#8b5cf6',
    'Branch-and-Bound': '#f59e0b',
    'Brute Force': '#f43f5e'
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <FlaskConical className="w-3.5 h-3.5" />
            Empirical Benchmark Laboratory
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            High-Resolution Algorithm Benchmarking & Profiling
          </h1>
          <p className="text-xs text-slate-400">
            Measure median wall-clock execution time (ms), state space operations, and peak heap memory across increasing graph sizes with statistical warm-up runs.
          </p>
        </div>

        {/* Category Selector */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-1 shrink-0">
          <button
            onClick={() => handleCategoryChange('shortest_path')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              category === 'shortest_path'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Shortest Path Suite
          </button>
          <button
            onClick={() => handleCategoryChange('tsp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              category === 'tsp'
                ? 'bg-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            TSP Exact Suite
          </button>
        </div>
      </div>

      {/* Benchmark Experiment Configuration */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-cyan-400" />
            Experiment Parameters
          </h3>
          <div className="flex items-center gap-2 text-xs">
            <Scale className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Y-Axis Scale:</span>
            <button
              onClick={() => setScaleType(scaleType === 'linear' ? 'log' : 'linear')}
              className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono font-bold border border-slate-700 hover:border-blue-500 cursor-pointer"
            >
              {scaleType.toUpperCase()}
            </button>
          </div>
        </div>

        {/* Algorithms and Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          {/* Algorithms */}
          <div className="md:col-span-2 space-y-2">
            <span className="text-slate-400 font-semibold block">Target Algorithms:</span>
            <div className="flex items-center gap-2 flex-wrap">
              {(category === 'shortest_path'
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
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: algoColors[algo] || '#38bdf8' }}
                    />
                    {algo}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Repetitions */}
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-300">Repetitions:</span>
              <span className="text-cyan-400 font-mono font-bold">{repetitions} runs</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={repetitions}
              onChange={(e) => setRepetitions(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          {/* Graph Density */}
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-300">Edge Density:</span>
              <span className="text-cyan-400 font-mono font-bold">{(density * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.8"
              step="0.05"
              value={density}
              onChange={(e) => setDensity(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Input Size Badges & Run Action */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-400 font-semibold">
              Input Sizes ({category === 'shortest_path' ? 'Nodes' : 'Cities'}):
            </span>
            {(category === 'shortest_path' ? spSizes : tspSizes).map((sz) => (
              <span
                key={sz}
                className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 font-mono font-bold"
              >
                {sz}
              </span>
            ))}
          </div>

          <button
            onClick={handleRunBenchmark}
            disabled={isRunning || selectedAlgos.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 cursor-pointer transition-all disabled:opacity-50"
          >
            {isRunning ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Play className="w-4 h-4 fill-white" />
            )}
            {isRunning ? 'Benchmarking in Background...' : 'Run Benchmark Suite'}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {benchmarkResult ? (
        <div className="space-y-6">
          {/* Export Action Bar */}
          <div className="flex items-center justify-between bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="text-xs">
              <span className="text-slate-300 font-bold">Benchmark Completed Successfully</span>
              <p className="text-slate-500">
                Environment: Python {benchmarkResult.environment.python_version} on {benchmarkResult.environment.system}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadCsv}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                Export CSV
              </button>
              <button
                onClick={handleDownloadJson}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                Export JSON
              </button>
            </div>
          </div>

          {/* Three Benchmark Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Time vs Size */}
            <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" />
                Execution Time vs Input Size (ms)
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <XAxis dataKey="size" stroke="#64748b" fontSize={11} label={{ value: 'Input Size', position: 'insideBottom', offset: -5 }} />
                    <YAxis
                      stroke="#64748b"
                      fontSize={11}
                      scale={scaleType === 'log' ? 'log' : 'auto'}
                      domain={scaleType === 'log' ? ['auto', 'auto'] : [0, 'auto']}
                    />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    {benchmarkResult.series.map((s) => (
                      <Line
                        key={s.algorithm}
                        type="monotone"
                        dataKey={s.algorithm}
                        stroke={algoColors[s.algorithm] || '#38bdf8'}
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Operations vs Size */}
            <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-purple-400" />
                State Operations vs Input Size
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={opsChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <XAxis dataKey="size" stroke="#64748b" fontSize={11} label={{ value: 'Input Size', position: 'insideBottom', offset: -5 }} />
                    <YAxis
                      stroke="#64748b"
                      fontSize={11}
                      scale={scaleType === 'log' ? 'log' : 'auto'}
                      domain={scaleType === 'log' ? ['auto', 'auto'] : [0, 'auto']}
                    />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    {benchmarkResult.series.map((s) => (
                      <Line
                        key={s.algorithm}
                        type="monotone"
                        dataKey={s.algorithm}
                        stroke={algoColors[s.algorithm] || '#38bdf8'}
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Table of Exact Empirical Benchmark Results */}
          <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white">Empirical Telemetry Table</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Input Size</th>
                    {benchmarkResult.series.map((s) => (
                      <th key={s.algorithm} className="py-2.5 px-3">
                        {s.algorithm} (ms / ops)
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {benchmarkResult.input_sizes.map((size, idx) => (
                    <tr key={size} className="hover:bg-slate-800/30">
                      <td className="py-2.5 px-3 font-bold text-cyan-400 font-sans">{size}</td>
                      {benchmarkResult.series.map((s) => (
                        <td key={s.algorithm} className="py-2.5 px-3 text-slate-300">
                          {s.times_ms[idx] !== null && s.times_ms[idx] !== undefined ? (
                            <>
                              <span className="font-bold text-white">{s.times_ms[idx]?.toFixed(3)} ms</span>
                              <span className="text-slate-500 block text-[10px]">
                                {s.operations[idx]} ops • {s.memory_kb[idx]} KB
                              </span>
                            </>
                          ) : (
                            <span className="text-slate-600 italic">Timed Out</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#0f172a]/60 border border-dashed border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <FlaskConical className="w-8 h-8 text-cyan-400 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Active Benchmark Results</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Configure your desired algorithms and input size range above, then click "Run Benchmark Suite" to execute statistical tests on the backend engine.
          </p>
        </div>
      )}
    </div>
  );
};
