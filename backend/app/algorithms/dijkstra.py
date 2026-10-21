import heapq
import time
import tracemalloc
from typing import Dict, List, Optional, Any, Tuple
from ..graph.models import GraphData

def run_dijkstra(
    graph: GraphData,
    source: str,
    target: Optional[str] = None,
    weight_attr: str = "weight",
    record_trace: bool = True,
    max_steps: int = 1500
) -> Dict[str, Any]:
    tracemalloc.start()
    start_time = time.perf_counter_ns()

    adj = graph.to_adjacency_dict(weight_attr=weight_attr)
    node_ids = [n.id for n in graph.nodes]

    # Check for negative weights
    has_negative_weights = False
    negative_edge_info = []
    for edge in graph.edges:
        w = getattr(edge, weight_attr, edge.weight)
        if w < 0:
            has_negative_weights = True
            negative_edge_info.append(f"{edge.source} -> {edge.target} ({w})")

    distances: Dict[str, float] = {nid: float("inf") for nid in node_ids}
    parents: Dict[str, Optional[str]] = {nid: None for nid in node_ids}
    visited: set = set()
    steps: List[Dict[str, Any]] = []

    distances[source] = 0.0
    entry_counter = 0
    pq: List[Tuple[float, int, str]] = [(0.0, entry_counter, source)]
    heap_ops = 1
    edges_evaluated = 0
    relaxations = 0

    warnings: List[str] = []
    if has_negative_weights:
        warnings.append(
            f"Negative edge weights detected ({', '.join(negative_edge_info[:3])}). "
            "Dijkstra's greedy visited set assumption may produce a suboptimal path or fail. "
            "Use Bellman-Ford for guaranteed correctness with negative weights."
        )

    if record_trace:
        init_desc = f"Initialized Dijkstra search at source node '{source}' with distance 0.0."
        if has_negative_weights:
            init_desc += " [WARNING: Negative edge weights present in graph!]"
        steps.append({
            "step_number": len(steps) + 1,
            "description": init_desc,
            "current_node": source,
            "visited_nodes": list(visited),
            "frontier_nodes": [source],
            "active_edge": None,
            "relaxed_edge": None,
            "distances": dict(distances),
            "parents": dict(parents),
            "priority_queue": [{"node": source, "dist": 0.0}]
        })

    while pq and len(steps) < max_steps:
        d, _, u = heapq.heappop(pq)
        heap_ops += 1

        if u in visited:
            continue
        visited.add(u)

        if record_trace and len(steps) < max_steps:
            steps.append({
                "step_number": len(steps) + 1,
                "description": f"Extracted node '{u}' with smallest tentative distance {d:.1f} from priority queue.",
                "current_node": u,
                "visited_nodes": list(visited),
                "frontier_nodes": [item[2] for item in pq if item[2] not in visited],
                "active_edge": None,
                "relaxed_edge": None,
                "distances": dict(distances),
                "parents": dict(parents),
                "priority_queue": [{"node": item[2], "dist": item[0]} for item in sorted(pq)[:8]]
            })

        # Early termination if single target found
        if target and u == target:
            if record_trace and len(steps) < max_steps:
                steps.append({
                    "step_number": len(steps) + 1,
                    "description": f"Target destination '{target}' reached with distance {d:.1f}." +
                        (" (Note: May be suboptimal due to negative edge weights)" if has_negative_weights else ""),
                    "current_node": target,
                    "visited_nodes": list(visited),
                    "frontier_nodes": [],
                    "active_edge": None,
                    "relaxed_edge": None,
                    "distances": dict(distances),
                    "parents": dict(parents),
                    "priority_queue": []
                })
            break

        for neighbor in adj.get(u, []):
            v = neighbor["node"]
            w = neighbor["weight"]
            edges_evaluated += 1

            if v in visited:
                # Highlight negative edge failure if a visited node could have been relaxed!
                if distances[u] + w < distances[v]:
                    if record_trace and len(steps) < max_steps:
                        steps.append({
                            "step_number": len(steps) + 1,
                            "description": f"[Greedy Invariant Violation] Edge {u} -> {v} (weight {w:.1f}) offers a shorter distance to '{v}' ({distances[u] + w:.1f} < {distances[v]:.1f}), but '{v}' was already settled by Dijkstra! Skipped — demonstrating Dijkstra's failure on negative weights.",
                            "current_node": u,
                            "visited_nodes": list(visited),
                            "frontier_nodes": [item[2] for item in pq if item[2] not in visited],
                            "active_edge": (u, v),
                            "relaxed_edge": None,
                            "distances": dict(distances),
                            "parents": dict(parents),
                            "priority_queue": [{"node": item[2], "dist": item[0]} for item in sorted(pq)[:8]]
                        })
                continue

            new_dist = distances[u] + w

            if record_trace and len(steps) < max_steps:
                steps.append({
                    "step_number": len(steps) + 1,
                    "description": f"Examining edge {u} -> {v} (weight {w:.1f}). Current dist to {v}: {distances[v]:.1f}, candidate: {new_dist:.1f}.",
                    "current_node": u,
                    "visited_nodes": list(visited),
                    "frontier_nodes": [item[2] for item in pq if item[2] not in visited],
                    "active_edge": (u, v),
                    "relaxed_edge": None,
                    "distances": dict(distances),
                    "parents": dict(parents),
                    "priority_queue": [{"node": item[2], "dist": item[0]} for item in sorted(pq)[:8]]
                })

            if new_dist < distances[v]:
                distances[v] = new_dist
                parents[v] = u
                relaxations += 1
                entry_counter += 1
                heapq.heappush(pq, (new_dist, entry_counter, v))
                heap_ops += 1

                if record_trace and len(steps) < max_steps:
                    steps.append({
                        "step_number": len(steps) + 1,
                        "description": f"Relaxed edge {u} -> {v}. Updated shortest distance to '{v}' to {new_dist:.1f}.",
                        "current_node": u,
                        "visited_nodes": list(visited),
                        "frontier_nodes": [item[2] for item in pq if item[2] not in visited],
                        "active_edge": (u, v),
                        "relaxed_edge": (u, v),
                        "distances": dict(distances),
                        "parents": dict(parents),
                        "priority_queue": [{"node": item[2], "dist": item[0]} for item in sorted(pq)[:8]]
                    })

    # Reconstruct path
    path = []
    edges_in_path = []
    total_cost = None
    status = "SUCCESS"

    if target:
        if distances[target] < float("inf"):
            curr: Optional[str] = target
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
            total_cost = None

    if has_negative_weights and status == "SUCCESS":
        status = "SUBOPTIMAL_DUE_TO_NEGATIVE_EDGES"

    end_time = time.perf_counter_ns()
    _, peak_mem = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    exec_time_ms = round((end_time - start_time) / 1_000_000, 4)

    return {
        "status": status,
        "algorithm": "Dijkstra's Algorithm",
        "problem_type": "Single-Source Shortest Path",
        "theoretical_complexity": {
            "time": "O((V + E) log V)",
            "space": "O(V + E)"
        },
        "path": path,
        "edges_in_path": edges_in_path,
        "total_cost": total_cost,
        "distances": {k: (v if v != float("inf") else None) for k, v in distances.items()},
        "execution_time_ms": exec_time_ms,
        "nodes_visited_count": len(visited),
        "edges_evaluated_count": edges_evaluated,
        "relaxations_count": relaxations,
        "heap_operations_count": heap_ops,
        "memory_peak_kb": round(peak_mem / 1024, 2),
        "steps": steps,
        "warnings": warnings,
        "message": "Note: Graph contains negative weights. Dijkstra's greedy invariant was violated." if has_negative_weights else None
    }
