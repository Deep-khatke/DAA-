import time
import tracemalloc
from typing import Dict, List, Optional, Any
from ..graph.models import GraphData

def run_bellman_ford(
    graph: GraphData,
    source: str,
    target: Optional[str] = None,
    weight_attr: str = "weight",
    record_trace: bool = True,
    max_steps: int = 1500
) -> Dict[str, Any]:
    tracemalloc.start()
    start_time = time.perf_counter_ns()

    node_ids = [n.id for n in graph.nodes]
    num_nodes = len(node_ids)

    # Flatten edges (including reverse direction if undirected)
    all_edges = []
    for e in graph.edges:
        w = getattr(e, weight_attr, e.weight)
        all_edges.append((e.source, e.target, float(w), e.id))
        if not graph.directed and not e.directed:
            all_edges.append((e.target, e.source, float(w), e.id))

    distances: Dict[str, float] = {nid: float("inf") for nid in node_ids}
    parents: Dict[str, Optional[str]] = {nid: None for nid in node_ids}
    distances[source] = 0.0

    steps: List[Dict[str, Any]] = []
    relaxations = 0
    edges_evaluated = 0

    if record_trace:
        steps.append({
            "step_number": 1,
            "description": f"Initialized Bellman-Ford at source '{source}'. All other distances set to infinity.",
            "current_node": source,
            "visited_nodes": [source],
            "active_edge": None,
            "relaxed_edge": None,
            "distances": dict(distances),
            "parents": dict(parents),
            "iteration": 0
        })

    # Relax edges up to V - 1 times
    for iteration in range(1, num_nodes):
        updated = False
        for u, v, w, eid in all_edges:
            edges_evaluated += 1

            if distances[u] != float("inf") and distances[u] + w < distances[v]:
                old_d = distances[v]
                distances[v] = distances[u] + w
                parents[v] = u
                relaxations += 1
                updated = True

                if record_trace and len(steps) < max_steps:
                    steps.append({
                        "step_number": len(steps) + 1,
                        "description": f"[Pass {iteration}/{num_nodes - 1}] Relaxed edge {u} -> {v} (weight {w:.1f}). Distance reduced from {('inf' if old_d == float('inf') else f'{old_d:.1f}')} to {distances[v]:.1f}.",
                        "current_node": v,
                        "visited_nodes": [nid for nid, d in distances.items() if d < float("inf")],
                        "active_edge": (u, v),
                        "relaxed_edge": (u, v),
                        "distances": dict(distances),
                        "parents": dict(parents),
                        "iteration": iteration
                    })

        # Early termination optimization if no distances changed in this pass
        if not updated:
            if record_trace and len(steps) < max_steps:
                steps.append({
                    "step_number": len(steps) + 1,
                    "description": f"Early termination: No edges were relaxed in pass {iteration}. Optimal shortest paths achieved.",
                    "current_node": None,
                    "visited_nodes": [nid for nid, d in distances.items() if d < float("inf")],
                    "active_edge": None,
                    "relaxed_edge": None,
                    "distances": dict(distances),
                    "parents": dict(parents),
                    "iteration": iteration
                })
            break

    # Negative cycle check (V-th iteration)
    has_negative_cycle = False
    cycle_nodes = []
    for u, v, w, eid in all_edges:
        if distances[u] != float("inf") and distances[u] + w < distances[v]:
            has_negative_cycle = True
            # Backtrack to find negative cycle
            curr = v
            visited_cycle_set = {}
            step_idx = 0
            while curr not in visited_cycle_set and curr is not None and step_idx < num_nodes * 2:
                visited_cycle_set[curr] = step_idx
                curr = parents.get(curr)
                step_idx += 1
            if curr:
                cycle_nodes.append(curr)
            break

    status = "SUCCESS"
    if has_negative_cycle:
        status = "NEGATIVE_CYCLE"
        if record_trace and len(steps) < max_steps:
            steps.append({
                "step_number": len(steps) + 1,
                "description": f"CRITICAL: Negative weight cycle detected in the graph! Shortest path distances are unbounded (-infinity).",
                "current_node": None,
                "visited_nodes": cycle_nodes,
                "active_edge": None,
                "relaxed_edge": None,
                "distances": dict(distances),
                "parents": dict(parents),
                "iteration": num_nodes
            })

    # Path reconstruction
    path = []
    edges_in_path = []
    total_cost = float("inf")

    if not has_negative_cycle and target:
        if distances[target] < float("inf"):
            curr = target
            while curr is not None:
                path.append(curr)
                curr = parents[curr]
            path.reverse()
            total_cost = distances[target]

            edge_map = {}
            for e in graph.edges:
                edge_map[(e.source, e.target)] = e.id
                if not graph.directed and not e.directed:
                    edge_map[(e.target, e.source)] = e.id

            for i in range(len(path) - 1):
                eid = edge_map.get((path[i], path[i + 1]))
                if eid:
                    edges_in_path.append(eid)
        else:
            status = "NO_PATH"

    end_time = time.perf_counter_ns()
    _, peak_mem = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    exec_time_ms = round((end_time - start_time) / 1_000_000, 4)

    return {
        "status": status,
        "algorithm": "Bellman-Ford Algorithm",
        "problem_type": "Single-Source Shortest Path (Negative Weights Supported)",
        "has_negative_cycle": has_negative_cycle,
        "theoretical_complexity": {
            "time": "O(V * E)",
            "space": "O(V)"
        },
        "path": path,
        "edges_in_path": edges_in_path,
        "total_cost": total_cost if total_cost != float("inf") else None,
        "distances": {k: (v if v != float("inf") else None) for k, v in distances.items()},
        "execution_time_ms": exec_time_ms,
        "nodes_visited_count": len([d for d in distances.values() if d < float("inf")]),
        "edges_evaluated_count": edges_evaluated,
        "relaxations_count": relaxations,
        "memory_peak_kb": round(peak_mem / 1024, 2),
        "steps": steps
    }
