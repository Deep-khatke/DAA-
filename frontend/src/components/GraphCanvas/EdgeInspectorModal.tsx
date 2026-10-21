import React, { useState } from 'react';
import { EdgeData } from '../../types';
import { X, Save, Trash2 } from 'lucide-react';

interface EdgeInspectorModalProps {
  edge: EdgeData;
  onSave: (updatedEdge: EdgeData) => void;
  onDelete: (edgeId: string) => void;
  onClose: () => void;
}

export const EdgeInspectorModal: React.FC<EdgeInspectorModalProps> = ({
  edge,
  onSave,
  onDelete,
  onClose
}) => {
  const [weight, setWeight] = useState(edge.weight.toString());
  const [travelTime, setTravelTime] = useState((edge.travel_time ?? edge.weight * 1.2).toFixed(1));
  const [cost, setCost] = useState((edge.cost ?? edge.weight * 0.8).toFixed(1));
  const [directed, setDirected] = useState(edge.directed ?? false);

  const handleSave = () => {
    const w = parseFloat(weight);
    if (isNaN(w)) return;
    onSave({
      ...edge,
      weight: w,
      travel_time: parseFloat(travelTime) || w * 1.2,
      cost: parseFloat(cost) || w * 0.8,
      directed
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#111827] border border-slate-700/80 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">Edge Properties</h3>
            <p className="text-xs text-slate-400">
              Connection: <span className="text-cyan-400 font-mono font-semibold">{edge.source}</span> → <span className="text-cyan-400 font-mono font-semibold">{edge.target}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 py-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1">
              Distance / Primary Weight
            </label>
            <input
              type="number"
              step="0.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">
              Estimated Travel Time (mins)
            </label>
            <input
              type="number"
              step="0.5"
              value={travelTime}
              onChange={(e) => setTravelTime(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">
              Toll / Transit Cost ($)
            </label>
            <input
              type="number"
              step="0.5"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="directedCheck"
              checked={directed}
              onChange={(e) => setDirected(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="directedCheck" className="text-slate-300 select-none cursor-pointer">
              One-way / Directed edge
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            onClick={() => {
              onDelete(edge.id);
              onClose();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-rose-400 hover:text-white hover:bg-rose-950/60 border border-rose-800/40 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 cursor-pointer transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
