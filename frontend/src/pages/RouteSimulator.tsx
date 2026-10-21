import React, { useState, useEffect, useRef } from 'react';
import { GraphData, AlgorithmResult } from '../types';
import {
  fetchScenario,
  generateGraph,
  executeAlgorithm,
  saveGraph,
  saveExperiment
} from '../services/api';
import { GraphCanvas } from '../components/GraphCanvas/GraphCanvas';
import { GeneratorModal } from '../components/GraphCanvas/GeneratorModal';
import { PlaybackControls } from '../components/Simulator/PlaybackControls';
import { StepLogPanel } from '../components/Simulator/StepLogPanel';
import { StatsCard } from '../components/Simulator/StatsCard';
import {
  Play,
  Sparkles,
  Save,
  RotateCcw,
  Sliders,
  AlertTriangle,
  FolderOpen,
  Plus,
  X,
  BookmarkPlus
} from 'lucide-react';

interface RouteSimulatorProps {
  initialScenarioId?: string;
  initialAlgorithm?: string;
  initialCustomGraph?: GraphData | null;
}

export const RouteSimulator: React.FC<RouteSimulatorProps> = ({
  initialScenarioId = 'city_navigation',
  initialAlgorithm = 'dijkstra',
  initialCustomGraph = null
}) => {
  const [graph, setGraph] = useState<GraphData | null>(initialCustomGraph);
  const [loading, setLoading] = useState(!initialCustomGraph);

  const [showGeneratorModal, setShowGeneratorModal] = useState(false);

  // Selected parameters
  const [algorithm, setAlgorithm] = useState<string>(initialAlgorithm);
  const [sourceNode, setSourceNode] = useState<string>('');
  const [targetNode, setTargetNode] = useState<string>('');
  const [intermediateStops, setIntermediateStops] = useState<string[]>([]);
  const [heuristic, setHeuristic] = useState<string>('euclidean');
  const [objective, setObjective] = useState<string>('weight'); // 'weight' | 'travel_time' | 'cost'

  // Execution & playback state
  const [isExecuting, setIsExecuting] = useState(false);
  const [result, setResult] = useState<AlgorithmResult | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const timerRef = useRef<number | null>(null);

  // Status feedback toast
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // Load initial scenario
  useEffect(() => {
    setLoading(true);
    fetchScenario(initialScenarioId)
      .then((g) => {
        setGraph(g);
        if (g.nodes.length >= 2) {
          setSourceNode(g.nodes[0].id);
          setTargetNode(g.nodes[g.nodes.length - 1].id);
        }
        setResult(null);
        setCurrentStepIndex(0);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [initialScenarioId]);

  // Handle scenario switch
  const handleLoadScenario = (scenarioId: string) => {
    setLoading(true);
    fetchScenario(scenarioId)
      .then((g) => {
        setGraph(g);
        if (g.nodes.length >= 2) {
          setSourceNode(g.nodes[0].id);
          setTargetNode(g.nodes[g.nodes.length - 1].id);
        }
        setIntermediateStops([]);
        setResult(null);
        setCurrentStepIndex(0);
        showToast(`Loaded scenario: ${scenarioId}`);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  // Handle graph generation
  const handleGenerateGraph = (params: any) => {
    generateGraph(params)
      .then((g) => {
        setGraph(g);
        if (g.nodes.length >= 2) {
          setSourceNode(g.nodes[0].id);
          setTargetNode(g.nodes[g.nodes.length - 1].id);
        }
        setIntermediateStops([]);
        setResult(null);
        setCurrentStepIndex(0);
        showToast(`Synthesized random ${params.graph_type} topology with ${g.nodes.length} nodes`);
      })
      .catch((err) => alert(err.message));
  };

  // Execute algorithm
  const handleExecute = async () => {
    if (!graph) return;
    setIsExecuting(true);
    setIsPlaying(false);

    try {
      const isTsp = algorithm === 'held_karp' || algorithm === 'branch_and_bound';
      const cities = isTsp ? graph.nodes.map((n) => n.id) : undefined;

      const res = await executeAlgorithm({
        graph,
        algorithm,
        source: !isTsp ? sourceNode : undefined,
        target: !isTsp ? targetNode : undefined,
        intermediate_stops: !isTsp ? intermediateStops : undefined,
        cities,
        heuristic,
        weight_attribute: objective,
        record_trace: true
      });

      setResult(res);
      setCurrentStepIndex(0);

      if (res.status === 'SUCCESS') {
        showToast(`Execution finished in ${res.execution_time_ms.toFixed(2)}ms`);
      } else if (res.status === 'NEGATIVE_CYCLE') {
        showToast('Negative weight cycle detected by Bellman-Ford');
      } else if (res.status === 'NO_PATH') {
        showToast('Destination is unreachable from source');
      }
    } catch (err: any) {
      alert(`Execution Error: ${err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  // Animation Playback Loop
  useEffect(() => {
    if (!isPlaying || !result?.steps || result.steps.length === 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const interval = Math.max(50, Math.round(500 / playbackSpeed));
    timerRef.current = window.setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= (result.steps?.length || 0) - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, interval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playbackSpeed, result]);

  // Intermediate Stop Handlers
  const handleAddIntermediateStop = (nodeId: string) => {
    if (nodeId && !intermediateStops.includes(nodeId) && nodeId !== sourceNode && nodeId !== targetNode) {
      setIntermediateStops([...intermediateStops, nodeId]);
    }
  };

  const handleRemoveIntermediateStop = (nodeId: string) => {
    setIntermediateStops(intermediateStops.filter((id) => id !== nodeId));
  };

  // Save current graph to database
  const handleSaveGraph = async () => {
    if (!graph) return;
    const name = prompt('Enter a name for this custom graph:');
    if (!name) return;
    try {
      await saveGraph(name, `Custom topology with ${graph.nodes.length} nodes and ${graph.edges.length} edges`, graph);
      showToast(`Graph '${name}' saved to SQLite database`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Save current experiment
  const handleSaveExperiment = async () => {
    if (!result || !graph) return;
    const title = prompt('Enter a title for this experiment run:', `${algorithm} on ${graph.nodes.length}V graph`);
    if (!title) return;
    try {
      await saveExperiment(
        title,
        algorithm.includes('tsp') || algorithm.includes('karp') || algorithm.includes('bound') ? 'tsp' : 'shortest_path',
        [result.algorithm],
        `Executed on graph (${graph.nodes.length} nodes, ${graph.edges.length} edges). Cost: ${result.total_cost}, Time: ${result.execution_time_ms}ms`,
        result
      );
      showToast(`Experiment run '${title}' saved successfully`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading || !graph) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-medium">Loading road network canvas...</p>
        </div>
      </div>
    );
  }

  const isTsp = algorithm === 'held_karp' || algorithm === 'branch_and_bound';
  const steps = result?.steps || [];
  const currentStep = steps[currentStepIndex] || null;

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Alert Notification */}
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xl border border-blue-400 flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4" />
          {statusMessage}
        </div>
      )}

      {/* Control Bar Header */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Preset Scenario Selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400 font-semibold uppercase flex items-center gap-1">
              <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
              Presets:
            </span>
            {[
              { id: 'city_navigation', label: 'City Grid' },
              { id: 'emergency_routing', label: 'Emergency Scene' },
              { id: 'delivery_tsp', label: 'Delivery TSP' },
              { id: 'negative_weights', label: 'Negative Weights' },
              { id: 'negative_cycle', label: 'Negative Cycle' }
            ].map((sc) => (
              <button
                key={sc.id}
                onClick={() => handleLoadScenario(sc.id)}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900 border border-slate-700 hover:border-blue-500 hover:text-cyan-400 text-slate-300 cursor-pointer transition-colors"
              >
                {sc.label}
              </button>
            ))}
          </div>

          {/* Graph Tools (Synthesize, Save, Reset) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowGeneratorModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Generate Topology
            </button>

            <button
              onClick={handleSaveGraph}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
              title="Save current graph layout to database"
            >
              <Save className="w-3.5 h-3.5 text-blue-400" />
              Save Graph
            </button>

            {result && (
              <button
                onClick={handleSaveExperiment}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
                title="Save this benchmark run to experiment history"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-emerald-400" />
                Save Run
              </button>
            )}
          </div>
        </div>

        {/* Algorithm Configuration Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4 mt-4 border-t border-slate-800 text-xs">
          {/* 1. Algorithm Selection */}
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Routing Algorithm</label>
            <select
              value={algorithm}
              onChange={(e) => {
                setAlgorithm(e.target.value);
                setResult(null);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-medium focus:border-blue-500"
            >
              <optgroup label="Shortest Path">
                <option value="dijkstra">Dijkstra's Algorithm</option>
                <option value="bellman_ford">Bellman-Ford Algorithm</option>
                <option value="floyd_warshall">Floyd-Warshall (All-Pairs)</option>
                <option value="astar">A* Heuristic Search</option>
              </optgroup>
              <optgroup label="Multi-Stop TSP">
                <option value="held_karp">Held-Karp Dynamic Prog.</option>
                <option value="branch_and_bound">Branch-and-Bound TSP</option>
              </optgroup>
            </select>
          </div>

          {/* 2. Source Node */}
          {!isTsp ? (
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Source (Origin)</label>
              <select
                value={sourceNode}
                onChange={(e) => setSourceNode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono focus:border-blue-500"
              >
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.id} — {n.label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Tour Scope</label>
              <div className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-cyan-400 font-mono">
                All {graph.nodes.length} Cities (Round-Trip)
              </div>
            </div>
          )}

          {/* 3. Destination Node */}
          {!isTsp ? (
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Target (Destination)</label>
              <select
                value={targetNode}
                onChange={(e) => setTargetNode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono focus:border-blue-500"
              >
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.id} — {n.label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Start & End City</label>
              <div className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-purple-400 font-mono">
                {graph.nodes[0]?.id || 'N0'} (Logistics Depot)
              </div>
            </div>
          )}

          {/* 4. Optimization Objective or Heuristic */}
          {!isTsp && algorithm === 'astar' ? (
            <div>
              <label className="block text-slate-400 font-semibold mb-1">A* Heuristic Function</label>
              <select
                value={heuristic}
                onChange={(e) => setHeuristic(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-cyan-300 font-medium focus:border-blue-500"
              >
                <option value="euclidean">Euclidean Distance (Straight Line)</option>
                <option value="manhattan">Manhattan Distance (L1 Grid)</option>
                <option value="chebyshev">Chebyshev Distance (Max Coord)</option>
                <option value="zero">Zero Heuristic (Dijkstra Mode)</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Optimization Objective</label>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-medium focus:border-blue-500"
              >
                <option value="weight">Shortest Distance</option>
                <option value="travel_time">Minimum Travel Time</option>
                <option value="cost">Minimum Financial Cost / Toll</option>
              </select>
            </div>
          )}

          {/* 5. Primary Execution Action */}
          <div className="flex items-end">
            <button
              onClick={handleExecute}
              disabled={isExecuting}
              className="w-full py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isExecuting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-white" />
              )}
              {isExecuting ? 'Computing...' : 'Execute & Trace'}
            </button>
          </div>
        </div>

        {/* Multi-Stop Intermediate Locations (Shortest Path Mode) */}
        {!isTsp && (
          <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center gap-3 text-xs flex-wrap">
            <span className="text-slate-400 font-semibold">Intermediate Waypoints:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {intermediateStops.map((stop) => (
                <span
                  key={stop}
                  className="px-2 py-0.5 rounded-lg bg-purple-950/70 border border-purple-500/40 text-purple-300 font-mono font-bold flex items-center gap-1"
                >
                  {stop}
                  <button
                    onClick={() => handleRemoveIntermediateStop(stop)}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

              {/* Add stop dropdown */}
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddIntermediateStop(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-slate-300 font-mono text-[11px]"
                defaultValue=""
              >
                <option value="" disabled>
                  + Add Stop...
                </option>
                {graph.nodes
                  .filter((n) => n.id !== sourceNode && n.id !== targetNode && !intermediateStops.includes(n.id))
                  .map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.id} ({n.label})
                    </option>
                  ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Main Graph Canvas */}
      <GraphCanvas
        graph={graph}
        onUpdateGraph={setGraph}
        currentStep={currentStep}
        optimalPath={result?.path || result?.tour}
        optimalEdges={result?.edges_in_path}
        sourceNode={sourceNode}
        targetNode={targetNode}
        intermediateStops={intermediateStops}
        onSelectNode={(nodeId) => {
          if (!sourceNode) setSourceNode(nodeId);
          else if (!targetNode) setTargetNode(nodeId);
        }}
      />

      {/* Animation Playback Scrubber & Speed Controls */}
      <PlaybackControls
        currentStepIndex={currentStepIndex}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onNext={() => setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1))}
        onPrev={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
        onReset={() => {
          setIsPlaying(false);
          setCurrentStepIndex(0);
        }}
        onJumpToEnd={() => {
          setIsPlaying(false);
          setCurrentStepIndex(steps.length - 1);
        }}
        playbackSpeed={playbackSpeed}
        onChangeSpeed={setPlaybackSpeed}
        onSeek={setCurrentStepIndex}
      />

      {/* Lower Dashboard: Metrics & Execution Trace Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StatsCard result={result} isRunning={isExecuting} />
        <StepLogPanel
          steps={steps}
          currentStepIndex={currentStepIndex}
          onSelectStep={(idx) => {
            setIsPlaying(false);
            setCurrentStepIndex(idx);
          }}
        />
      </div>

      {/* Generator Modal */}
      {showGeneratorModal && (
        <GeneratorModal
          onGenerate={handleGenerateGraph}
          onClose={() => setShowGeneratorModal(false)}
        />
      )}
    </div>
  );
};
