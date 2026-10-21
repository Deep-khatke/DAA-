import {
  GraphData,
  AlgorithmResult,
  ComparisonResult,
  BenchmarkResponse,
  OverviewStats,
  GraphRecord,
  ExperimentRecord
} from '../types';

const API_BASE = '/api';

export async function fetchHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function fetchOverviewStats(): Promise<OverviewStats> {
  const res = await fetch(`${API_BASE}/overview/stats`);
  if (!res.ok) throw new Error('Failed to fetch overview stats');
  return res.json();
}

export async function fetchScenario(scenarioId: string): Promise<GraphData> {
  const res = await fetch(`${API_BASE}/graphs/scenario/${scenarioId}`);
  if (!res.ok) throw new Error(`Failed to load scenario ${scenarioId}`);
  return res.json();
}

export async function generateGraph(params: {
  num_nodes: number;
  edge_density: number;
  directed: boolean;
  min_weight: number;
  max_weight: number;
  seed?: number | null;
  graph_type: string;
  allow_negative?: boolean;
}): Promise<GraphData> {
  const res = await fetch(`${API_BASE}/graphs/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) throw new Error('Graph generation failed');
  return res.json();
}

export async function validateGraph(graph: GraphData): Promise<{ valid: boolean; warnings: string[]; error?: string }> {
  const res = await fetch(`${API_BASE}/graphs/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(graph)
  });
  return res.json();
}

export async function executeAlgorithm(params: {
  graph: GraphData;
  algorithm: string;
  source?: string;
  target?: string;
  intermediate_stops?: string[];
  cities?: string[];
  heuristic?: string;
  weight_attribute?: string;
  record_trace?: boolean;
}): Promise<AlgorithmResult> {
  const res = await fetch(`${API_BASE}/algorithms/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Execution failed' }));
    throw new Error(err.detail || 'Execution failed');
  }
  return res.json();
}

export async function compareAlgorithms(params: {
  graph: GraphData;
  problem_type: string;
  algorithms: string[];
  source?: string;
  target?: string;
  cities?: string[];
  heuristic?: string;
  weight_attribute?: string;
}): Promise<ComparisonResult> {
  const res = await fetch(`${API_BASE}/algorithms/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Comparison failed' }));
    throw new Error(err.detail || 'Comparison failed');
  }
  return res.json();
}

export async function runBenchmark(params: {
  category: string;
  algorithms: string[];
  input_sizes: number[];
  repetitions: number;
  density: number;
  graph_type: string;
  seed?: number;
}): Promise<BenchmarkResponse> {
  const res = await fetch(`${API_BASE}/benchmarks/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Benchmark failed' }));
    throw new Error(err.detail || 'Benchmark failed');
  }
  return res.json();
}

export async function exportBenchmarkCsv(benchmarkData: BenchmarkResponse): Promise<Blob> {
  const res = await fetch(`${API_BASE}/benchmarks/export-csv`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(benchmarkData)
  });
  if (!res.ok) throw new Error('CSV export failed');
  return res.blob();
}

export async function fetchSavedGraphs(): Promise<GraphRecord[]> {
  const res = await fetch(`${API_BASE}/graphs`);
  if (!res.ok) throw new Error('Failed to fetch saved graphs');
  return res.json();
}

export async function saveGraph(name: string, description: string, graph: GraphData): Promise<{ id: number; message: string }> {
  const res = await fetch(`${API_BASE}/graphs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, graph })
  });
  if (!res.ok) throw new Error('Failed to save graph');
  return res.json();
}

export async function deleteGraph(graphId: number): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/graphs/${graphId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete graph');
  return res.json();
}

export async function fetchSavedExperiments(): Promise<ExperimentRecord[]> {
  const res = await fetch(`${API_BASE}/experiments`);
  if (!res.ok) throw new Error('Failed to fetch experiments');
  return res.json();
}

export async function saveExperiment(
  title: string,
  problem_type: string,
  algorithms_run: string[],
  summary: string,
  results: Record<string, any>
): Promise<{ id: number; message: string }> {
  const res = await fetch(`${API_BASE}/experiments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, problem_type, algorithms_run, summary, results })
  });
  if (!res.ok) throw new Error('Failed to save experiment');
  return res.json();
}

export async function deleteExperiment(experimentId: number): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/experiments/${experimentId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete experiment');
  return res.json();
}

export async function exportExperimentMarkdown(experimentId: number): Promise<string> {
  const res = await fetch(`${API_BASE}/experiments/${experimentId}/export`);
  if (!res.ok) throw new Error('Failed to export experiment');
  return res.text();
}
