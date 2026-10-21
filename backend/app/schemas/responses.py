from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from ..graph.models import GraphData

class ExecutionStep(BaseModel):
    step_number: int
    description: str
    current_node: Optional[str] = None
    visited_nodes: Optional[List[str]] = Field(default_factory=list)
    frontier_nodes: Optional[List[str]] = Field(default_factory=list)
    active_edge: Optional[Any] = None
    relaxed_edge: Optional[Any] = None
    distances: Optional[Dict[str, Optional[float]]] = None
    parents: Optional[Dict[str, Optional[str]]] = None
    priority_queue: Optional[List[Dict[str, Any]]] = None
    matrix: Optional[List[List[Optional[float]]]] = None
    extra: Optional[Dict[str, Any]] = None

class AlgorithmResult(BaseModel):
    status: str
    algorithm: str
    problem_type: Optional[str] = "Single-Source Shortest Path"
    theoretical_complexity: Optional[Dict[str, str]] = Field(default_factory=dict)
    execution_time_ms: float = 0.0
    path: Optional[List[str]] = Field(default_factory=list)
    edges_in_path: Optional[List[str]] = Field(default_factory=list)
    total_cost: Optional[float] = None
    tour: Optional[List[str]] = None
    distances: Optional[Dict[str, Optional[float]]] = None
    nodes_visited_count: Optional[int] = 0
    edges_evaluated_count: Optional[int] = 0
    relaxations_count: Optional[int] = 0
    heap_operations_count: Optional[int] = 0
    comparisons_count: Optional[int] = 0
    matrix_updates_count: Optional[int] = 0
    states_computed: Optional[int] = 0
    subproblems_evaluated: Optional[int] = 0
    total_nodes_generated: Optional[int] = 0
    expanded_nodes_count: Optional[int] = 0
    pruned_nodes_count: Optional[int] = 0
    pruning_percentage: Optional[float] = None
    permutations_evaluated: Optional[int] = 0
    memory_peak_kb: Optional[float] = 0.0
    steps: Optional[List[Dict[str, Any]]] = Field(default_factory=list)
    warnings: Optional[List[str]] = Field(default_factory=list)
    message: Optional[str] = None

class ComparisonResult(BaseModel):
    problem_type: str
    results: Dict[str, AlgorithmResult]
    fastest_algorithm: str
    summary: Dict[str, Any]

class BenchmarkSeries(BaseModel):
    algorithm: str
    times_ms: List[Optional[float]]
    operations: List[Optional[int]]
    memory_kb: List[Optional[float]]

class BenchmarkResponse(BaseModel):
    category: str
    input_sizes: List[int]
    series: List[BenchmarkSeries]
    repetitions: int
    environment: Dict[str, Any]

class GraphRecordResponse(BaseModel):
    id: int
    name: str
    description: str
    graph: GraphData
    created_at: str

class ExperimentRecordResponse(BaseModel):
    id: int
    title: str
    problem_type: str
    algorithms_run: List[str]
    summary: str
    results: Dict[str, Any]
    created_at: str
