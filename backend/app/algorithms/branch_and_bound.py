import heapq
import time
import tracemalloc
from typing import Dict, List, Optional, Any, Tuple
from ..graph.models import GraphData
from .held_karp import build_tsp_matrix

def compute_lower_bound(
    dist_matrix: List[List[float]],
    path: List[int],
    n: int
) -> float:
    # Set of unvisited cities
    visited_set = set(path)
    unvisited = [i for i in range(n) if i not in visited_set]

    # Current cost of path so far
    cost_so_far = 0.0
    for i in range(len(path) - 1):
        cost_so_far += dist_matrix[path[i]][path[i + 1]]

    if not unvisited:
        # All visited, just need to return to start
        return cost_so_far + dist_matrix[path[-1]][path[0]]

    curr_city = path[-1]
    start_city = path[0]

    # 1. Outgoing from current city to any unvisited city
    min_from_curr = min(dist_matrix[curr_city][w] for w in unvisited)

    # 2. Outgoing from each unvisited city to another unvisited or start_city
    unvisited_outgoing_sum = 0.0
    for u in unvisited:
        eligible_targets = [w for w in unvisited if w != u] + [start_city]
        min_out = min(dist_matrix[u][w] for w in eligible_targets)
        unvisited_outgoing_sum += min_out

    return cost_so_far + min_from_curr + unvisited_outgoing_sum

def run_branch_and_bound(
    graph: GraphData,
    cities: Optional[List[str]] = None,
    record_trace: bool = True,
    max_steps: int = 1000
) -> Dict[str, Any]:
    tracemalloc.start()
    start_time = time.perf_counter_ns()

    if not cities or len(cities) < 2:
        cities = [n.id for n in graph.nodes]

    n = len(cities)
    if n > 16:
        tracemalloc.stop()
        return {
            "status": "ERROR",
            "message": f"Branch-and-Bound TSP cannot run on {n} cities due to O(n!) worst-case complexity.",
            "algorithm": "Branch-and-Bound TSP",
            "execution_time_ms": 0.0,
            "tour": [],
            "total_cost": float("inf"),
            "steps": []
        }

    dist_matrix, city_to_idx, idx_to_city = build_tsp_matrix(graph, cities)

    # Priority queue for Best-First Branch and Bound
    # Elements: (lower_bound, path_length, counter, path, current_cost)
    start_city = 0
    init_path = [start_city]
    init_lb = compute_lower_bound(dist_matrix, init_path, n)

    counter = 0
    pq: List[Tuple[float, int, int, List[int], float]] = [
        (init_lb, 1, counter, init_path, 0.0)
    ]

    best_tour: Optional[List[int]] = None
    best_cost = float("inf")

    total_nodes_generated = 1
    expanded_nodes = 0
    pruned_nodes = 0
    steps: List[Dict[str, Any]] = []

    if record_trace:
        steps.append({
            "step_number": 1,
            "description": f"Initialized Branch-and-Bound at root with start city '{idx_to_city[start_city]}'. Initial Lower Bound = {init_lb:.1f}.",
            "current_city": idx_to_city[start_city],
            "current_path": [idx_to_city[start_city]],
            "lower_bound": init_lb,
            "incumbent_cost": "infinity",
            "action": "ROOT_INITIALIZED"
        })

    while pq:
        lb, path_len, _, path, curr_cost = heapq.heappop(pq)

        # Prune if lower bound already cannot beat incumbent
        if lb >= best_cost:
            pruned_nodes += 1
            if record_trace and len(steps) < max_steps:
                steps.append({
                    "step_number": len(steps) + 1,
                    "description": f"Pruned branch {[idx_to_city[c] for c in path]}: Lower bound {lb:.1f} >= Incumbent {best_cost:.1f}.",
                    "current_city": idx_to_city[path[-1]],
                    "current_path": [idx_to_city[c] for c in path],
                    "lower_bound": lb,
                    "incumbent_cost": best_cost,
                    "action": "PRUNED"
                })
            continue

        expanded_nodes += 1
        curr_city = path[-1]

        # Check if full tour formed
        if len(path) == n:
            tour_cost = curr_cost + dist_matrix[curr_city][start_city]
            if tour_cost < best_cost:
                best_cost = tour_cost
                best_tour = path + [start_city]

                if record_trace and len(steps) < max_steps:
                    steps.append({
                        "step_number": len(steps) + 1,
                        "description": f"New Incumbent Best Tour Found! Cost: {best_cost:.1f}, Tour: {[idx_to_city[c] for c in best_tour]}.",
                        "current_city": idx_to_city[curr_city],
                        "current_path": [idx_to_city[c] for c in best_tour],
                        "lower_bound": lb,
                        "incumbent_cost": best_cost,
                        "action": "INCUMBENT_UPDATED"
                    })
            continue

        # Generate branches to unvisited cities
        visited_set = set(path)
        unvisited = [c for c in range(n) if c not in visited_set]

        # Branch to each candidate city
        for next_city in unvisited:
            next_cost = curr_cost + dist_matrix[curr_city][next_city]
            next_path = path + [next_city]
            next_lb = compute_lower_bound(dist_matrix, next_path, n)
            total_nodes_generated += 1

            if next_lb < best_cost:
                counter += 1
                heapq.heappush(pq, (next_lb, len(next_path), counter, next_path, next_cost))
                if record_trace and len(steps) < max_steps and (len(next_path) <= 3 or len(next_path) == n):
                    steps.append({
                        "step_number": len(steps) + 1,
                        "description": f"Branch expanded to '{idx_to_city[next_city]}'. Path: {[idx_to_city[c] for c in next_path]}, LB = {next_lb:.1f} < Incumbent {best_cost:.1f}.",
                        "current_city": idx_to_city[next_city],
                        "current_path": [idx_to_city[c] for c in next_path],
                        "lower_bound": next_lb,
                        "incumbent_cost": best_cost if best_cost != float("inf") else "infinity",
                        "action": "BRANCH_ADDED"
                    })
            else:
                pruned_nodes += 1
                if record_trace and len(steps) < max_steps and (len(next_path) <= 3 or len(next_path) == n):
                    steps.append({
                        "step_number": len(steps) + 1,
                        "description": f"Immediately pruned candidate '{idx_to_city[next_city]}': LB {next_lb:.1f} >= Incumbent {best_cost:.1f}.",
                        "current_city": idx_to_city[next_city],
                        "current_path": [idx_to_city[c] for c in next_path],
                        "lower_bound": next_lb,
                        "incumbent_cost": best_cost if best_cost != float("inf") else "infinity",
                        "action": "IMMEDIATELY_PRUNED"
                    })

    end_time = time.perf_counter_ns()
    _, peak_mem = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    exec_time_ms = round((end_time - start_time) / 1_000_000, 4)

    tour_labels = [idx_to_city[c] for c in best_tour] if best_tour else []

    # Calculate pruning percentage
    pruning_pct = round((pruned_nodes / max(1, total_nodes_generated)) * 100, 2)

    return {
        "status": "SUCCESS" if best_cost < float("inf") else "NO_TOUR",
        "algorithm": "Branch-and-Bound TSP",
        "problem_type": "Traveling Salesperson Problem (TSP)",
        "theoretical_complexity": {
            "time": "O(n!) worst case; substantially pruned in practice",
            "space": "O(n · b) state-space frontier"
        },
        "tour": tour_labels,
        "total_cost": round(best_cost, 2) if best_cost < float("inf") else None,
        "num_cities": n,
        "total_nodes_generated": total_nodes_generated,
        "expanded_nodes_count": expanded_nodes,
        "pruned_nodes_count": pruned_nodes,
        "pruning_percentage": pruning_pct,
        "execution_time_ms": exec_time_ms,
        "memory_peak_kb": round(peak_mem / 1024, 2),
        "steps": steps
    }
