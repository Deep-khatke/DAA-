import React, { useState, useEffect } from 'react';
import { GraphRecord, ExperimentRecord } from '../types';
import {
  fetchSavedGraphs,
  deleteGraph,
  fetchSavedExperiments,
  deleteExperiment,
  exportExperimentMarkdown
} from '../services/api';
import {
  BookmarkCheck,
  GitFork,
  Trash2,
  ExternalLink,
  Download,
  Calendar,
  Layers,
  FileText
} from 'lucide-react';

interface SavedExperimentsProps {
  onLoadGraphIntoSimulator: (graph: any) => void;
}

export const SavedExperiments: React.FC<SavedExperimentsProps> = ({
  onLoadGraphIntoSimulator
}) => {
  const [activeTab, setActiveTab] = useState<'experiments' | 'graphs'>('experiments');
  const [graphs, setGraphs] = useState<GraphRecord[]>([]);
  const [experiments, setExperiments] = useState<ExperimentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [gData, eData] = await Promise.all([
        fetchSavedGraphs(),
        fetchSavedExperiments()
      ]);
      setGraphs(gData);
      setExperiments(eData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteGraph = async (id: number) => {
    if (!confirm('Are you sure you want to delete this saved graph?')) return;
    try {
      await deleteGraph(id);
      setGraphs(graphs.filter((g) => g.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteExperiment = async (id: number) => {
    if (!confirm('Are you sure you want to delete this experiment run?')) return;
    try {
      await deleteExperiment(id);
      setExperiments(experiments.filter((e) => e.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDownloadMarkdown = async (id: number, title: string) => {
    try {
      const md = await exportExperimentMarkdown(id);
      const blob = new Blob([md], { type: 'text/markdown' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.toLowerCase().replace(/\s+/g, '_')}_report.md`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <BookmarkCheck className="w-3.5 h-3.5" />
            Persistence & Experiment Vault
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Saved Topologies & Research Experiments
          </h1>
          <p className="text-xs text-slate-400">
            Persisted SQLite records of benchmark executions, customized road networks, and downloadable markdown reports.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-1 shrink-0">
          <button
            onClick={() => setActiveTab('experiments')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'experiments'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Experiment Runs ({experiments.length})
          </button>
          <button
            onClick={() => setActiveTab('graphs')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'graphs'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Saved Topologies ({graphs.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 space-y-2">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Querying database records...</p>
        </div>
      ) : activeTab === 'experiments' ? (
        /* Experiments Tab */
        experiments.length === 0 ? (
          <div className="bg-[#0f172a]/60 border border-dashed border-slate-800 rounded-2xl p-12 text-center text-xs text-slate-500">
            No saved experiments yet. Run an algorithm in the simulator and click "Save Run" to record it.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {experiments.map((exp) => (
              <div
                key={exp.id}
                className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-cyan-300">
                      {exp.problem_type.toUpperCase()}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                      <Calendar className="w-3 h-3" />
                      {new Date(exp.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white">{exp.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{exp.summary}</p>

                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    {exp.algorithms_run.map((algo, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-mono"
                      >
                        {algo}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleDownloadMarkdown(exp.id, exp.title)}
                    className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Report (.md)
                  </button>
                  <button
                    onClick={() => handleDeleteExperiment(exp.id)}
                    className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-slate-800 cursor-pointer"
                    title="Delete experiment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Graphs Tab */
        graphs.length === 0 ? (
          <div className="bg-[#0f172a]/60 border border-dashed border-slate-800 rounded-2xl p-12 text-center text-xs text-slate-500">
            No custom graphs saved yet. Customize a graph on the canvas and click "Save Graph".
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {graphs.map((g) => (
              <div
                key={g.id}
                className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      {g.graph.nodes.length} Nodes • {g.graph.edges.length} Edges
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {new Date(g.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white">{g.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{g.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <button
                    onClick={() => onLoadGraphIntoSimulator(g.graph)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer shadow"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Load in Simulator
                  </button>
                  <button
                    onClick={() => handleDeleteGraph(g.id)}
                    className="text-rose-400 hover:text-rose-300 p-1.5 rounded hover:bg-slate-800 cursor-pointer"
                    title="Delete topology"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
};
