from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from ..graph.models import GraphData

class AlgorithmExecutionRequest(BaseModel):
    graph: GraphData
    algorithm: str
    source: Optional[str] = None
    target: Optional[str] = None
    intermediate_stops: Optional[List[str]] = Field(default_factory=list)
    cities: Optional[List[str]] = None
    heuristic: Optional[str] = "euclidean"
    weight_attribute: Optional[str] = "weight"
    record_trace: bool = True

class ComparisonRequest(BaseModel):
    graph: GraphData
    problem_type: str = "shortest_path"  # "shortest_path" or "tsp"
    algorithms: List[str]
    source: Optional[str] = None
    target: Optional[str] = None
    cities: Optional[List[str]] = None
    heuristic: Optional[str] = "euclidean"
    weight_attribute: Optional[str] = "weight"

class BenchmarkRequest(BaseModel):
    category: str = "shortest_path"  # "shortest_path" or "tsp"
    algorithms: List[str]
    input_sizes: List[int] = Field(default_factory=lambda: [10, 20, 30, 40, 50])
    repetitions: int = 3
    density: float = 0.35
    graph_type: str = "geometric"
    seed: Optional[int] = 42

class GenerateGraphRequest(BaseModel):
    num_nodes: int = 10
    edge_density: float = 0.3
    directed: bool = False
    min_weight: float = 1.0
    max_weight: float = 50.0
    seed: Optional[int] = None
    graph_type: str = "geometric"
    allow_negative: bool = False

class SaveGraphRequest(BaseModel):
    name: str
    description: Optional[str] = ""
    graph: GraphData

class SaveExperimentRequest(BaseModel):
    title: str
    problem_type: str
    algorithms_run: List[str]
    summary: Optional[str] = ""
    results: Dict[str, Any]
