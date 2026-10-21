from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field

class Node(BaseModel):
    id: str
    label: str
    x: float
    y: float
    color: Optional[str] = "#3b82f6"
    metadata: Dict[str, Any] = Field(default_factory=dict)

class Edge(BaseModel):
    id: str
    source: str
    target: str
    weight: float
    travel_time: Optional[float] = None
    cost: Optional[float] = None
    directed: bool = False
    metadata: Dict[str, Any] = Field(default_factory=dict)

class GraphData(BaseModel):
    nodes: List[Node]
    edges: List[Edge]
    directed: bool = False

    def to_adjacency_dict(self, weight_attr: str = "weight") -> Dict[str, List[Dict[str, Any]]]:
        adj: Dict[str, List[Dict[str, Any]]] = {n.id: [] for n in self.nodes}
        for e in self.edges:
            w = getattr(e, weight_attr, None)
            if w is None or w <= 0 and weight_attr != "weight":
                w = e.weight
            adj[e.source].append({"node": e.target, "weight": float(w), "edge_id": e.id})
            if not self.directed and not e.directed:
                adj[e.target].append({"node": e.source, "weight": float(w), "edge_id": e.id})
        return adj
