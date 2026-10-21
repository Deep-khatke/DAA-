import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GraphData, NodeData, EdgeData, ExecutionStep } from '../../types';
import { EdgeInspectorModal } from './EdgeInspectorModal';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  PlusCircle,
  Link as LinkIcon,
  Trash2,
  MousePointer
} from 'lucide-react';

interface GraphCanvasProps {
  graph: GraphData;
  onUpdateGraph: (updatedGraph: GraphData) => void;
  currentStep?: ExecutionStep | null;
  optimalPath?: string[];
  optimalEdges?: string[];
  sourceNode?: string;
  targetNode?: string;
  intermediateStops?: string[];
  onSelectNode?: (nodeId: string) => void;
}

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
  graph,
  onUpdateGraph,
  currentStep,
  optimalPath = [],
  optimalEdges = [],
  sourceNode,
  targetNode,
  intermediateStops = [],
  onSelectNode
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Node dragging
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);

  // Tools: 'select', 'add_node', 'connect'
  const [toolMode, setToolMode] = useState<'select' | 'add_node' | 'connect'>('select');
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Selected edge for inspector modal
  const [editingEdge, setEditingEdge] = useState<EdgeData | null>(null);
  const [selectedElement, setSelectedElement] = useState<{ type: 'node' | 'edge'; id: string } | null>(null);

  // Handle zoom
  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.min(2.5, Math.max(0.4, prev + delta)));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Convert client coordinates to SVG canvas space
  const getCanvasCoords = useCallback(
    (e: React.MouseEvent) => {
      if (!containerRef.current) return { x: 0, y: 0 };
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;
      return { x: Math.round(x), y: Math.round(y) };
    },
    [pan, zoom]
  );

  // Canvas mousedown: pan or add node
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // Only pan if left clicking background
    if (e.target === e.currentTarget || (e.target as HTMLElement).tagName === 'svg') {
      if (toolMode === 'add_node') {
        const coords = getCanvasCoords(e);
        const newId = `N${graph.nodes.length + 1}`;
        const newNode: NodeData = {
          id: newId,
          label: `Node ${newId}`,
          x: coords.x,
          y: coords.y,
          color: '#3b82f6'
        };
        onUpdateGraph({
          ...graph,
          nodes: [...graph.nodes, newNode]
        });
        setToolMode('select');
      } else {
        setIsPanning(true);
        setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        setSelectedElement(null);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    } else if (draggingNodeId) {
      const coords = getCanvasCoords(e);
      const updatedNodes = graph.nodes.map((n) =>
        n.id === draggingNodeId ? { ...n, x: coords.x, y: coords.y } : n
      );
      onUpdateGraph({
        ...graph,
        nodes: updatedNodes
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggingNodeId(null);
  };

  // Node click handling
  const handleNodeClick = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();

    if (toolMode === 'connect') {
      if (!connectSourceId) {
        setConnectSourceId(nodeId);
      } else if (connectSourceId !== nodeId) {
        // Connect source to target
        const edgeId = `E${graph.edges.length + 1}`;
        const sourceNode = graph.nodes.find((n) => n.id === connectSourceId);
        const targetNode = graph.nodes.find((n) => n.id === nodeId);
        const dist = sourceNode && targetNode
          ? Math.round(Math.hypot(sourceNode.x - targetNode.x, sourceNode.y - targetNode.y) / 10)
          : 10;

        const newEdge: EdgeData = {
          id: edgeId,
          source: connectSourceId,
          target: nodeId,
          weight: Math.max(1, dist),
          travel_time: Math.max(1, dist * 1.2),
          cost: Math.max(1, dist * 0.8),
          directed: graph.directed
        };

        onUpdateGraph({
          ...graph,
          edges: [...graph.edges, newEdge]
        });
        setConnectSourceId(null);
        setToolMode('select');
      }
    } else {
      setSelectedElement({ type: 'node', id: nodeId });
      if (onSelectNode) {
        onSelectNode(nodeId);
      }
    }
  };

  // Node dragging start
  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    if (toolMode === 'select') {
      e.stopPropagation();
      setDraggingNodeId(nodeId);
    }
  };

  // Delete selected item
  const handleDeleteSelected = () => {
    if (!selectedElement) return;
    if (selectedElement.type === 'node') {
      const remainingNodes = graph.nodes.filter((n) => n.id !== selectedElement.id);
      const remainingEdges = graph.edges.filter(
        (e) => e.source !== selectedElement.id && e.target !== selectedElement.id
      );
      onUpdateGraph({
        ...graph,
        nodes: remainingNodes,
        edges: remainingEdges
      });
    } else {
      const remainingEdges = graph.edges.filter((e) => e.id !== selectedElement.id);
      onUpdateGraph({
        ...graph,
        edges: remainingEdges
      });
    }
    setSelectedElement(null);
  };

  // Keyboard shortcut for delete
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const targetTag = (e.target as HTMLElement).tagName;
        if (targetTag !== 'INPUT' && targetTag !== 'TEXTAREA') {
          handleDeleteSelected();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElement, graph]);

  // Derived step highlights
  const activeEdge = currentStep?.active_edge;
  const relaxedEdge = currentStep?.relaxed_edge;
  const visitedSet = new Set(currentStep?.visited_nodes || []);
  const frontierSet = new Set(currentStep?.frontier_nodes || []);
  const currentNode = currentStep?.current_node || currentStep?.current_city;

  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));

  return (
    <div
      ref={containerRef}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="relative w-full h-[540px] lg:h-[620px] bg-[#090d16] rounded-2xl border border-slate-800/80 overflow-hidden shadow-2xl select-none cursor-grab active:cursor-grabbing"
    >
      {/* Background Grid Pattern */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
        <defs>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#334155" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Main Interactive SVG Canvas */}
      <svg
        className="w-full h-full"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0'
        }}
      >
        <defs>
          {/* Arrowhead marker for directed edges */}
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="22"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#64748b" />
          </marker>
          <marker
            id="arrow-optimal"
            viewBox="0 0 10 10"
            refX="22"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#38bdf8" />
          </marker>

          {/* Glow filter */}
          <filter id="glow-path" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. EDGES */}
        <g className="edges-layer">
          {graph.edges.map((edge) => {
            const u = nodeMap.get(edge.source);
            const v = nodeMap.get(edge.target);
            if (!u || !v) return null;

            // Check edge status in algorithm execution
            const isOptimal = optimalEdges.includes(edge.id) ||
              (optimalPath.length > 1 &&
                optimalPath.some((node, i) =>
                  i < optimalPath.length - 1 &&
                  ((node === edge.source && optimalPath[i + 1] === edge.target) ||
                    (!edge.directed && !graph.directed && node === edge.target && optimalPath[i + 1] === edge.source))
                ));

            const isActive = activeEdge &&
              ((activeEdge[0] === edge.source && activeEdge[1] === edge.target) ||
                (!edge.directed && !graph.directed && activeEdge[0] === edge.target && activeEdge[1] === edge.source));

            const isRelaxed = relaxedEdge &&
              ((relaxedEdge[0] === edge.source && relaxedEdge[1] === edge.target) ||
                (!edge.directed && !graph.directed && relaxedEdge[0] === edge.target && relaxedEdge[1] === edge.source));

            const isSelected = selectedElement?.type === 'edge' && selectedElement.id === edge.id;

            // Midpoint coordinates for weight tag
            const midX = (u.x + v.x) / 2;
            const midY = (u.y + v.y) / 2;

            // Colors based on state
            let strokeColor = '#334155';
            let strokeWidth = 2.2;
            let marker = (edge.directed || graph.directed) ? 'url(#arrow)' : undefined;

            if (isOptimal) {
              strokeColor = '#06b6d4';
              strokeWidth = 4.5;
              marker = 'url(#arrow-optimal)';
            } else if (isRelaxed) {
              strokeColor = '#10b981';
              strokeWidth = 3.8;
            } else if (isActive) {
              strokeColor = '#f59e0b';
              strokeWidth = 3.5;
            } else if (isSelected) {
              strokeColor = '#3b82f6';
              strokeWidth = 3.2;
            }

            return (
              <g
                key={edge.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedElement({ type: 'edge', id: edge.id });
                  setEditingEdge(edge);
                }}
                className="cursor-pointer group"
              >
                {/* Invisible wider hit-box */}
                <line
                  x1={u.x}
                  y1={u.y}
                  x2={v.x}
                  y2={v.y}
                  stroke="transparent"
                  strokeWidth="18"
                />

                {/* Visible edge line */}
                <line
                  x1={u.x}
                  y1={u.y}
                  x2={v.x}
                  y2={v.y}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  markerEnd={marker}
                  filter={isOptimal ? 'url(#glow-path)' : undefined}
                  className={`transition-colors duration-200 ${isOptimal ? 'pulse-edge' : ''}`}
                />

                {/* Edge Weight Pill Tag */}
                <g transform={`translate(${midX}, ${midY})`}>
                  <rect
                    x="-18"
                    y="-10"
                    width="36"
                    height="20"
                    rx="10"
                    fill={isOptimal ? '#083344' : isSelected ? '#1e3a8a' : '#0f172a'}
                    stroke={isOptimal ? '#06b6d4' : isSelected ? '#60a5fa' : '#334155'}
                    strokeWidth="1.2"
                    className="group-hover:stroke-blue-400 transition-colors shadow-lg"
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fill={isOptimal ? '#38bdf8' : '#e2e8f0'}
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {edge.weight}
                  </text>
                </g>
              </g>
            );
          })}
        </g>

        {/* Rubberband line while in 'connect' tool mode */}
        {toolMode === 'connect' && connectSourceId && (
          (() => {
            const src = nodeMap.get(connectSourceId);
            if (!src) return null;
            return (
              <circle
                cx={src.x}
                cy={src.y}
                r="24"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                className="animate-spin"
              />
            );
          })()
        )}

        {/* 2. NODES */}
        <g className="nodes-layer">
          {graph.nodes.map((node) => {
            const isSource = node.id === sourceNode;
            const isTarget = node.id === targetNode;
            const isIntermediate = intermediateStops.includes(node.id);
            const isCurrent = node.id === currentNode;
            const isVisited = visitedSet.has(node.id);
            const isFrontier = frontierSet.has(node.id);
            const isSelected = selectedElement?.type === 'node' && selectedElement.id === node.id;
            const isInOptimalPath = optimalPath.includes(node.id);

            // Node base color
            let fillColor = '#1e293b';
            let strokeColor = '#475569';
            let strokeWidth = 2.5;

            if (isSource) {
              fillColor = '#065f46';
              strokeColor = '#10b981';
              strokeWidth = 3.5;
            } else if (isTarget) {
              fillColor = '#881337';
              strokeColor = '#f43f5e';
              strokeWidth = 3.5;
            } else if (isIntermediate) {
              fillColor = '#581c87';
              strokeColor = '#c084fc';
              strokeWidth = 3.2;
            } else if (isCurrent) {
              fillColor = '#78350f';
              strokeColor = '#fbbf24';
              strokeWidth = 4;
            } else if (isInOptimalPath) {
              fillColor = '#0c4a6e';
              strokeColor = '#38bdf8';
              strokeWidth = 3.5;
            } else if (isVisited) {
              fillColor = '#134e4a';
              strokeColor = '#2dd4bf';
            } else if (isFrontier) {
              fillColor = '#1e1b4b';
              strokeColor = '#818cf8';
            }

            if (isSelected) {
              strokeColor = '#38bdf8';
              strokeWidth = 4;
            }

            // Tentative distance badge from current step if available
            const tentativeDist = currentStep?.distances?.[node.id];

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={(e) => handleNodeClick(e, node.id)}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                className="cursor-pointer group"
              >
                {/* Current node pulsing halo */}
                {isCurrent && (
                  <circle
                    r="26"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    className="animate-ping opacity-75"
                  />
                )}

                {/* Frontier glow ring */}
                {isFrontier && !isCurrent && (
                  <circle
                    r="22"
                    fill="none"
                    stroke="#818cf8"
                    strokeWidth="1.8"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Node Circle */}
                <circle
                  r="18"
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  className="transition-all duration-200 group-hover:scale-110 shadow-lg"
                />

                {/* Node Label Text */}
                <text
                  y="4.5"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="bold"
                  fontFamily="monospace"
                  className="select-none pointer-events-none"
                >
                  {node.id}
                </text>

                {/* Distance / Cost overlay badge during algorithm step */}
                {tentativeDist !== undefined && tentativeDist !== null && (
                  <g transform="translate(0, -26)">
                    <rect
                      x="-18"
                      y="-8"
                      width="36"
                      height="16"
                      rx="8"
                      fill="#020617"
                      stroke="#06b6d4"
                      strokeWidth="1"
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill="#38bdf8"
                      fontSize="9.5"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {tentativeDist === Infinity ? '∞' : tentativeDist.toFixed(1)}
                    </text>
                  </g>
                )}

                {/* Source / Target Badges */}
                {isSource && (
                  <text y="32" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="bold">
                    START
                  </text>
                )}
                {isTarget && (
                  <text y="32" textAnchor="middle" fill="#fb7185" fontSize="10" fontWeight="bold">
                    GOAL
                  </text>
                )}
                {isIntermediate && !isSource && !isTarget && (
                  <text y="32" textAnchor="middle" fill="#c084fc" fontSize="9.5" fontWeight="bold">
                    STOP
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Floating Toolbar Controls */}
      <div className="absolute top-4 left-4 flex items-center gap-1.5 p-1.5 bg-[#0f172a]/85 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-xl z-20">
        <button
          onClick={() => {
            setToolMode('select');
            setConnectSourceId(null);
          }}
          className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
            toolMode === 'select'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
          title="Pointer tool: drag nodes or select elements"
        >
          <MousePointer className="w-4 h-4" />
          <span className="hidden sm:inline">Select</span>
        </button>

        <button
          onClick={() => {
            setToolMode('add_node');
            setConnectSourceId(null);
          }}
          className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
            toolMode === 'add_node'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
          title="Click anywhere on the canvas to place a new node"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Add Node</span>
        </button>

        <button
          onClick={() => {
            setToolMode('connect');
            setConnectSourceId(null);
          }}
          className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
            toolMode === 'connect'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
          title="Click two nodes consecutively to connect with an edge"
        >
          <LinkIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Connect</span>
        </button>

        {selectedElement && (
          <button
            onClick={handleDeleteSelected}
            className="p-2 rounded-lg text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-950/60 border border-rose-800/40 flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Delete selected node or edge (or press Delete key)"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        )}
      </div>

      {/* Floating Zoom & View Controls */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1.5 p-1.5 bg-[#0f172a]/85 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-xl z-20">
        <button
          onClick={() => handleZoom(0.15)}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          title="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <span className="text-[11px] font-mono font-semibold text-slate-400 px-1">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => handleZoom(-0.15)}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          title="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleResetView}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          title="Reset zoom and center view"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Canvas Help Hint */}
      <div className="absolute bottom-4 left-4 text-[11px] text-slate-400 bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-800 hidden md:block">
        {toolMode === 'connect'
          ? connectSourceId
            ? `Click target node to connect with '${connectSourceId}'`
            : 'Select starting node to begin connection'
          : toolMode === 'add_node'
          ? 'Click anywhere on canvas to create a new node'
          : 'Tip: Drag nodes to rearrange • Click weight tag to edit properties'}
      </div>

      {/* Edge Inspector Modal */}
      {editingEdge && (
        <EdgeInspectorModal
          edge={editingEdge}
          onSave={(updated) => {
            const updatedEdges = graph.edges.map((e) => (e.id === updated.id ? updated : e));
            onUpdateGraph({ ...graph, edges: updatedEdges });
          }}
          onDelete={(id) => {
            const updatedEdges = graph.edges.filter((e) => e.id !== id);
            onUpdateGraph({ ...graph, edges: updatedEdges });
          }}
          onClose={() => setEditingEdge(null)}
        />
      )}
    </div>
  );
};
