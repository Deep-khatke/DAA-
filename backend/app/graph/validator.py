from typing import List, Tuple, Set
from .models import GraphData

class ValidationError(Exception):
    def __init__(self, message: str, code: str = "INVALID_GRAPH"):
        super().__init__(message)
        self.code = code
        self.message = message

def validate_graph(graph: GraphData) -> Tuple[bool, List[str]]:
    warnings = []
    node_ids: Set[str] = set()

    if not graph.nodes:
        raise ValidationError("Graph must contain at least one node.", "EMPTY_GRAPH")

    for node in graph.nodes:
        if node.id in node_ids:
            raise ValidationError(f"Duplicate node ID detected: '{node.id}'", "DUPLICATE_NODE")
        node_ids.add(node.id)

    edge_ids: Set[str] = set()
    has_negative_weights = False

    for edge in graph.edges:
        if edge.id in edge_ids:
            warnings.append(f"Duplicate edge ID: {edge.id}")
        edge_ids.add(edge.id)

        if edge.source not in node_ids:
            raise ValidationError(f"Edge '{edge.id}' source '{edge.source}' does not exist.", "DANGLING_EDGE")
        if edge.target not in node_ids:
            raise ValidationError(f"Edge '{edge.id}' target '{edge.target}' does not exist.", "DANGLING_EDGE")

        if edge.weight < 0:
            has_negative_weights = True

    if has_negative_weights:
        warnings.append("Graph contains negative edge weights. Dijkstra and A* cannot be used reliably.")

    return True, warnings
