import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { RouteSimulator } from './pages/RouteSimulator';
import { AlgorithmArena } from './pages/AlgorithmArena';
import { ComplexityAnalyzer } from './pages/ComplexityAnalyzer';
import { BenchmarkLab } from './pages/BenchmarkLab';
import { AlgorithmExplorer } from './pages/AlgorithmExplorer';
import { SavedExperiments } from './pages/SavedExperiments';
import { About } from './pages/About';
import { fetchHealth } from './services/api';
import { GraphData } from './types';
import { GitFork, GraduationCap } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [apiConnected, setApiConnected] = useState<boolean>(false);

  // Cross-page state for jumping into simulator with scenario/algo
  const [simulatorScenarioId, setSimulatorScenarioId] = useState<string>('city_navigation');
  const [simulatorAlgorithm, setSimulatorAlgorithm] = useState<string>('dijkstra');
  const [customSimulatorGraph, setCustomSimulatorGraph] = useState<GraphData | null>(null);

  // Polling backend health
  useEffect(() => {
    const checkApi = async () => {
      try {
        const res = await fetchHealth();
        setApiConnected(res.status === 'healthy');
      } catch (err) {
        setApiConnected(false);
      }
    };
    checkApi();
    const interval = setInterval(checkApi, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleNavigate = (tab: string, scenarioId?: string, algorithm?: string) => {
    if (scenarioId) setSimulatorScenarioId(scenarioId);
    if (algorithm) setSimulatorAlgorithm(algorithm);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadGraphIntoSimulator = (graph: GraphData) => {
    setCustomSimulatorGraph(graph);
    setActiveTab('simulator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-200 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        apiConnected={apiConnected}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 pt-6">
        {activeTab === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
        {activeTab === 'simulator' && (
          <RouteSimulator
            key={`${simulatorScenarioId}-${simulatorAlgorithm}-${customSimulatorGraph ? 'custom' : 'preset'}`}
            initialScenarioId={simulatorScenarioId}
            initialAlgorithm={simulatorAlgorithm}
            initialCustomGraph={customSimulatorGraph}
          />
        )}
        {activeTab === 'arena' && <AlgorithmArena />}
        {activeTab === 'complexity' && <ComplexityAnalyzer />}
        {activeTab === 'benchmarks' && <BenchmarkLab />}
        {activeTab === 'explorer' && <AlgorithmExplorer />}
        {activeTab === 'experiments' && (
          <SavedExperiments onLoadGraphIntoSimulator={handleLoadGraphIntoSimulator} />
        )}
        {activeTab === 'about' && <About />}
      </main>

      {/* Professional Academic Project Footer */}
      <footer className="border-t border-slate-800/80 bg-[#060a12] py-8 px-4 lg:px-6 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GitFork className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-slate-300">RouteX</span>
            <span>— Intelligent Route Optimization & Complexity Analysis</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
              Design and Analysis of Algorithms (DAA)
            </span>
            <span>•</span>
            <span>Full-Stack Python + React Engine</span>
            <span>•</span>
            <span className="text-emerald-400">v1.0.0 Production</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
