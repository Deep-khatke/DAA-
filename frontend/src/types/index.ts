export interface NodeData {
  id: string;
  label: string;
  x: number;
  y: number;
  color?: string;
  metadata?: Record<string, any>;
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  weight: number;
  travel_time?: number;
  cost?: number;
  directed?: boolean;
  metadata?: Record<string, any>;
}

export interface GraphData {
  nodes: NodeData[];
  edges: EdgeData[];
  directed: boolean;
}

export interface ExecutionStep {
  step_number: number;
  description: string;
  current_node?: string | null;
  current_city?: string | null;
  intermediate_node?: string | null;
  visited_nodes?: string[];
  visited_subset?: string[];
  frontier_nodes?: string[];
  active_edge?: [string, string] | null;
  relaxed_edge?: [string, string] | null;
  distances?: Record<string, number | null>;
  f_scores?: Record<string, number | null>;
  parents?: Record<string, string | null>;
  priority_queue?: Array<{ node: string; dist?: number; f?: number; g?: number; h?: number }>;
  matrix?: Array<Array<number | null>>;
  node_labels?: string[];
  iteration?: number;
  lower_bound?: number;
  incumbent_cost?: number | string;
  action?: string;
  cost_so_far?: number;
  mask?: number;
}

export interface AlgorithmResult {
  status: 'SUCCESS' | 'NO_PATH' | 'NEGATIVE_CYCLE' | 'ERROR' | 'NO_TOUR';
  algorithm: string;
  problem_type: string;
  theoretical_complexity: {
    time: string;
    space: string;
  };
  path?: string[];
  edges_in_path?: string[];
  total_cost?: number | null;
  tour?: string[];
  distances?: Record<string, number | null>;
  execution_time_ms: number;
  nodes_visited_count?: number;
  edges_evaluated_count?: number;
  relaxations_count?: number;
  heap_operations_count?: number;
  comparisons_count?: number;
  matrix_updates_count?: number;
  states_computed?: number;
  subproblems_evaluated?: number;
  total_nodes_generated?: number;
  expanded_nodes_count?: number;
  pruned_nodes_count?: number;
  pruning_percentage?: number;
  permutations_evaluated?: number;
  memory_peak_kb?: number;
  steps?: ExecutionStep[];
  warnings?: string[];
  message?: string;
}

export interface ComparisonResult {
  problem_type: string;
  results: Record<string, AlgorithmResult>;
  fastest_algorithm: string;
  summary: {
    total_algorithms_tested: number;
    fastest_time_ms: number | null;
    node_count: number;
    edge_count: number;
  };
}

export interface BenchmarkSeries {
  algorithm: string;
  times_ms: (number | null)[];
  operations: (number | null)[];
  memory_kb: (number | null)[];
}

export interface BenchmarkResponse {
  category: string;
  input_sizes: number[];
  series: BenchmarkSeries[];
  repetitions: number;
  environment: {
    python_version: string;
    system: string;
    machine: string;
    processor: string;
  };
}

export interface GraphRecord {
  id: number;
  name: string;
  description: string;
  graph: GraphData;
  created_at: string;
}

export interface ExperimentRecord {
  id: number;
  title: string;
  problem_type: string;
  algorithms_run: string[];
  summary: string;
  results: Record<string, any>;
  created_at: string;
}

export interface OverviewStats {
  algorithms_implemented: number;
  algorithms_list: Array<{
    name: string;
    category: string;
    complexity: string;
    space: string;
    optimal: boolean;
  }>;
  default_graph: {
    nodes: number;
    edges: number;
    density: number;
  };
  experiments_conducted: number;
  fastest_observed_shortest_path: string;
  fastest_observed_tsp: string;
}
