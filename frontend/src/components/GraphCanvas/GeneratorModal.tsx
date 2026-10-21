import React, { useState } from 'react';
import { X, Sparkles, RefreshCw } from 'lucide-react';

interface GeneratorModalProps {
  onGenerate: (params: {
    num_nodes: number;
    edge_density: number;
    directed: boolean;
    min_weight: number;
    max_weight: number;
    seed?: number | null;
    graph_type: string;
    allow_negative: boolean;
  }) => void;
  onClose: () => void;
}

export const GeneratorModal: React.FC<GeneratorModalProps> = ({
  onGenerate,
  onClose
}) => {
  const [numNodes, setNumNodes] = useState(10);
  const [density, setDensity] = useState(0.35);
  const [directed, setDirected] = useState(false);
  const [minWeight, setMinWeight] = useState(2.0);
  const [maxWeight, setMaxWeight] = useState(30.0);
  const [graphType, setGraphType] = useState('geometric');
  const [allowNegative, setAllowNegative] = useState(false);
  const [seed, setSeed] = useState<number | ''>(Math.floor(Math.random() * 1000));

  const handleGenerate = () => {
    onGenerate({
      num_nodes: Number(numNodes),
      edge_density: Number(density),
      directed,
      min_weight: Number(minWeight),
      max_weight: Number(maxWeight),
      seed: seed === '' ? null : Number(seed),
      graph_type: graphType,
      allow_negative: allowNegative
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#111827] border border-slate-700/80 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Generate Custom Network</h3>
              <p className="text-xs text-slate-400">Configure synthetic graph topology parameters</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 py-4 text-xs">
          <div>
            <div className="flex justify-between text-slate-300 font-medium mb-1">
              <span>Node Count (V):</span>
              <span className="text-cyan-400 font-mono font-bold">{numNodes}</span>
            </div>
            <input
              type="range"
              min="4"
              max="40"
              value={numNodes}
              onChange={(e) => setNumNodes(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 font-medium mb-1">
              <span>Edge Density / Extra Connections:</span>
              <span className="text-cyan-400 font-mono font-bold">{(density * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.9"
              step="0.05"
              value={density}
              onChange={(e) => setDensity(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Min Weight</label>
              <input
                type="number"
                min="0.5"
                max="50"
                value={minWeight}
                onChange={(e) => setMinWeight(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Max Weight</label>
              <input
                type="number"
                min="1"
                max="100"
                value={maxWeight}
                onChange={(e) => setMaxWeight(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Graph Topology Style</label>
            <select
              value={graphType}
              onChange={(e) => setGraphType(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
            >
              <option value="geometric">Geometric / Planar Road Lattice</option>
              <option value="grid">Orthogonal City Grid</option>
              <option value="ring_lattice">Radial / Ring Highway Topology</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Random Seed</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Random"
                  value={seed}
                  onChange={(e) => setSeed(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-28 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => setSeed(Math.floor(Math.random() * 10000))}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  title="Roll new seed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={directed}
                  onChange={(e) => setDirected(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-300">Directed Graph</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allowNegative}
                  onChange={(e) => setAllowNegative(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-rose-500 focus:ring-rose-500"
                />
                <span className="text-slate-300">Allow Negative Weights</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 cursor-pointer transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Synthesize Graph
          </button>
        </div>
      </div>
    </div>
  );
};
