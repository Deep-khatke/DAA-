import time
import tracemalloc
from typing import Dict, List, Optional, Any
from ..graph.models import GraphData

def run_floyd_warshall(
    graph: GraphData,
    source: Optional[str] = None,
    target: Optional[str] = None,
    weight_attr: str = "weight",
    record_trace: bool = True,
    max_steps: int = 500
) -> Dict[str, Any]:
    tracemalloc.start()
    start_time = time.perf_counter_ns()

    node_ids = [n.id for n in graph.nodes]
    n = len(node_ids)
    node_to_idx = {nid: i for i, nid in enumerate(node_ids)}

    # Distance matrix and next matrix
    dist = [[float("inf")] * n for _ in range(n)]
    next_node = [[None] * n for _ in range(n)]

    for i in range(n):
        dist[i][i] = 0.0

    for e in graph.edges:
        u_idx = node_to_idx.get(e.source)
        v_idx = node_to_idx.get(e.target)
        if u_idx is not None and v_idx is not None:
            w = float(getattr(e, weight_attr, e.weight))
            if w < dist[u_idx][v_idx]:
                dist[u_idx][v_idx] = w
                next_node[u_idx][v_idx] = v_idx
            if not graph.directed and not e.directed:
                if w < dist[v_idx][u_idx]:
                    dist[v_idx][u_idx] = w
                    next_node[v_idx][u_idx] = u_idx

    steps: List[Dict[str, Any]] = []
    matrix_updates = 0
    comparisons = 0

    if record_trace:
        # Snapshot initial matrix
        steps.append({
            "step_number": 1,
            "description": "Initialized Floyd-Warshall distance matrix with direct edge weights and 0 on diagonal.",
            "current_node": None,
            "intermediate_node": None,
            "visited_nodes": [],
            "active_edge": None,
            "relaxed_edge": None,
            "matrix": [[(round(dist[r][c], 1) if dist[r][c] != float("inf") else None) for c in range(n)] for r in range(n)],
            "node_labels": node_ids,
            "k_index": -1
        })

    # Triply-nested loops: k (intermediate), i (source), j (destination)
    for k in range(n):
        k_node = node_ids[k]
        k_updated = False
        for i in range(n):
            for j in range(n):
                comparisons += 1
                if dist[i][k] != float("inf") and dist[k][j] != float("inf"):
                    cand = dist[i][k] + dist[k][j]
                    if cand < dist[i][j]:
                        dist[i][j] = cand
                        next_node[i][j] = next_node[i][k]
                        matrix_updates += 1
                        k_updated = True

                        if record_trace and len(steps) < max_steps:
                            steps.append({
                                "step_number": len(steps) + 1,
                                "description": f"Intermediate node '{k_node}': Path {node_ids[i]} -> {node_ids[j]} shortened via {k_node} to {cand:.1f}.",
                                "current_node": node_ids[i],
                                "intermediate_node": k_node,
                                "visited_nodes": [node_ids[i], k_node, node_ids[j]],
                                "active_edge": (node_ids[i], node_ids[j]),
                                "relaxed_edge": (node_ids[i], node_ids[j]),
                                "matrix": [[(round(dist[r][c], 1) if dist[r][c] != float("inf") else None) for c in range(n)] for r in range(n)],
                                "node_labels": node_ids,
                                "k_index": k
                            })

    # Negative cycle check
    has_negative_cycle = False
    for i in range(n):
        if dist[i][i] < 0:
            has_negative_cycle = True
            break

    # Reconstruct path if source and target specified
    path = []
    edges_in_path = []
    total_cost = float("inf")
    status = "SUCCESS"

    if has_negative_cycle:
        status = "NEGATIVE_CYCLE"
    elif source and target:
        u_idx = node_to_idx.get(source)
        v_idx = node_to_idx.get(target)
        if u_idx is not None and v_idx is not None:
            if dist[u_idx][v_idx] < float("inf"):
                total_cost = dist[u_idx][v_idx]
                curr = u_idx
                path.append(node_ids[curr])
                visited_detect = set()
                while curr != v_idx and curr is not None:
                    visited_detect.add(curr)
                    nxt = next_node[curr][v_idx]
                    if nxt is None or nxt in visited_detect:
                        break
                    path.append(node_ids[nxt])
                    curr = nxt

                edge_map = {}
                for e in graph.edges:
                    edge_map[(e.source, e.target)] = e.id
                    if not graph.directed and not e.directed:
                        edge_map[(e.target, e.source)] = e.id

                for p_i in range(len(path) - 1):
                    eid = edge_map.get((path[p_i], path[p_i + 1]))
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
        "algorithm": "Floyd-Warshall Algorithm",
        "problem_type": "All-Pairs Shortest Path",
        "has_negative_cycle": has_negative_cycle,
        "theoretical_complexity": {
            "time": "O(V³)",
            "space": "O(V²)"
        },
        "path": path,
        "edges_in_path": edges_in_path,
        "total_cost": total_cost if total_cost != float("inf") else None,
        "matrix": [[(round(dist[r][c], 1) if dist[r][c] != float("inf") else None) for c in range(n)] for r in range(n)],
        "node_labels": node_ids,
        "execution_time_ms": exec_time_ms,
        "nodes_visited_count": n,
        "comparisons_count": comparisons,
        "matrix_updates_count": matrix_updates,
        "memory_peak_kb": round(peak_mem / 1024, 2),
        "steps": steps
    }
