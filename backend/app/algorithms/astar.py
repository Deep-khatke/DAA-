import heapq
import math
import time
import tracemalloc
from typing import Dict, List, Optional, Any, Tuple
from ..graph.models import GraphData

def calculate_heuristic(
    graph: GraphData,
    u_id: str,
    target_id: str,
    heuristic_type: str = "euclidean"
) -> float:
    if heuristic_type == "zero":
        return 0.0

    node_map = {n.id: n for n in graph.nodes}
    u = node_map.get(u_id)
    v = node_map.get(target_id)
    if not u or not v:
        return 0.0

    dx = abs(u.x - v.x)
    dy = abs(u.y - v.y)

    # Heuristic scale factor: graph edge weights are scaled approx Euclidean / 10
    scale = 0.08

    if heuristic_type == "euclidean":
        return round(math.hypot(dx, dy) * scale, 2)
    elif heuristic_type == "manhattan":
        return round((dx + dy) * scale, 2)
    elif heuristic_type == "chebyshev":
        return round(max(dx, dy) * scale, 2)
    return 0.0

def run_astar(
    graph: GraphData,
    source: str,
    target: str,
    heuristic_type: str = "euclidean",
    weight_attr: str = "weight",
    record_trace: bool = True,
    max_steps: int = 1500
) -> Dict[str, Any]:
    tracemalloc.start()
    start_time = time.perf_counter_ns()

    adj = graph.to_adjacency_dict(weight_attr=weight_attr)
    node_ids = [n.id for n in graph.nodes]

    # Validate non-negative weights
    for edge in graph.edges:
        w = getattr(edge, weight_attr, edge.weight)
        if w < 0:
            tracemalloc.stop()
            return {
                "status": "ERROR",
                "message": f"A* Search requires non-negative edge weights (found weight {w} on edge {edge.id}). Use Bellman-Ford for negative weights.",
                "algorithm": f"A* Search ({heuristic_type})",
                "problem_type": "Heuristic Path Search",
                "theoretical_complexity": {
                    "time": "O((V + E) log V)",
                    "space": "O(V)"
                },
                "execution_time_ms": 0.0,
                "path": [],
                "edges_in_path": [],
                "total_cost": None,
                "nodes_visited_count": 0,
                "edges_evaluated_count": 0,
                "relaxations_count": 0,
                "heap_operations_count": 0,
                "memory_peak_kb": 0.0,
                "steps": [],
                "warnings": [f"Negative weight {w} on edge {edge.id}. A* requires non-negative weights to ensure admissible heuristic."]
            }

    g_score: Dict[str, float] = {nid: float("inf") for nid in node_ids}
    f_score: Dict[str, float] = {nid: float("inf") for nid in node_ids}
    parents: Dict[str, Optional[str]] = {nid: None for nid in node_ids}
    closed_set: set = set()

    g_score[source] = 0.0
    h_init = calculate_heuristic(graph, source, target, heuristic_type)
    f_score[source] = h_init

    entry_counter = 0
    pq: List[Tuple[float, float, int, str]] = [(f_score[source], 0.0, entry_counter, source)]
    heap_ops = 1
    edges_evaluated = 0
    relaxations = 0
    steps: List[Dict[str, Any]] = []

    if record_trace:
        steps.append({
            "step_number": 1,
            "description": f"Initialized A* Search at source '{source}'. Target: '{target}', Heuristic: '{heuristic_type}'. h({source}) = {h_init:.1f}, f({source}) = {f_score[source]:.1f}.",
            "current_node": source,
            "visited_nodes": [],
            "frontier_nodes": [source],
            "active_edge": None,
            "relaxed_edge": None,
            "distances": dict(g_score),
            "f_scores": dict(f_score),
            "parents": dict(parents),
            "priority_queue": [{"node": source, "f": f_score[source], "g": 0.0, "h": h_init}]
        })

    target_reached = False

    while pq and len(steps) < max_steps:
        f_val, g_val, _, u = heapq.heappop(pq)
        heap_ops += 1

        if u in closed_set:
            continue
        closed_set.add(u)

        if record_trace and len(steps) < max_steps:
            h_u = calculate_heuristic(graph, u, target, heuristic_type)
            steps.append({
                "step_number": len(steps) + 1,
                "description": f"Expanded node '{u}' with min f = g({g_score[u]:.1f}) + h({h_u:.1f}) = {f_val:.1f}.",
                "current_node": u,
                "visited_nodes": list(closed_set),
                "frontier_nodes": [item[3] for item in pq if item[3] not in closed_set],
                "active_edge": None,
                "relaxed_edge": None,
                "distances": dict(g_score),
                "f_scores": dict(f_score),
                "parents": dict(parents),
                "priority_queue": [{"node": it[3], "f": round(it[0], 1), "g": round(it[1], 1)} for it in sorted(pq)[:8]]
            })

        if u == target:
            target_reached = True
            if record_trace and len(steps) < max_steps:
                steps.append({
                    "step_number": len(steps) + 1,
                    "description": f"Goal node '{target}' reached! Optimal path verified with total cost {g_score[target]:.1f}.",
                    "current_node": target,
                    "visited_nodes": list(closed_set),
                    "frontier_nodes": [],
                    "active_edge": None,
                    "relaxed_edge": None,
                    "distances": dict(g_score),
                    "f_scores": dict(f_score),
                    "parents": dict(parents),
                    "priority_queue": []
                })
            break

        for neighbor in adj.get(u, []):
            v = neighbor["node"]
            w = neighbor["weight"]
            edges_evaluated += 1

            if v in closed_set:
                continue

            tentative_g = g_score[u] + w

            if tentative_g < g_score[v]:
                parents[v] = u
                g_score[v] = tentative_g
                h_v = calculate_heuristic(graph, v, target, heuristic_type)
                f_score[v] = tentative_g + h_v
                relaxations += 1
                entry_counter += 1
                heapq.heappush(pq, (f_score[v], tentative_g, entry_counter, v))
                heap_ops += 1

                if record_trace and len(steps) < max_steps:
                    steps.append({
                        "step_number": len(steps) + 1,
                        "description": f"Relaxed edge {u} -> {v}. New g({v}) = {tentative_g:.1f}, h({v}) = {h_v:.1f}, f({v}) = {f_score[v]:.1f}.",
                        "current_node": u,
                        "visited_nodes": list(closed_set),
                        "frontier_nodes": [item[3] for item in pq if item[3] not in closed_set],
                        "active_edge": (u, v),
                        "relaxed_edge": (u, v),
                        "distances": dict(g_score),
                        "f_scores": dict(f_score),
                        "parents": dict(parents),
                        "priority_queue": [{"node": it[3], "f": round(it[0], 1), "g": round(it[1], 1)} for it in sorted(pq)[:8]]
                    })

    # Path reconstruction
    path = []
    edges_in_path = []
    total_cost = float("inf")
    status = "SUCCESS"

    if target_reached and g_score[target] < float("inf"):
        curr: Optional[str] = target
        while curr is not None:
            path.append(curr)
            curr = parents[curr]
        path.reverse()
        total_cost = g_score[target]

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
        "algorithm": f"A* Search ({heuristic_type.capitalize()})",
        "heuristic": heuristic_type,
        "problem_type": "Heuristic Path Search",
        "theoretical_complexity": {
            "time": "O((V + E) log V) with consistent heuristic; O(b^d) general",
            "space": "O(V)"
        },
        "path": path,
        "edges_in_path": edges_in_path,
        "total_cost": total_cost if total_cost != float("inf") else None,
        "distances": {k: (v if v != float("inf") else None) for k, v in g_score.items()},
        "execution_time_ms": exec_time_ms,
        "nodes_visited_count": len(closed_set),
        "edges_evaluated_count": edges_evaluated,
        "relaxations_count": relaxations,
        "heap_operations_count": heap_ops,
        "memory_peak_kb": round(peak_mem / 1024, 2),
        "steps": steps
    }
