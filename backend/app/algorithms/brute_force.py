import itertools
import time
import tracemalloc
from typing import Dict, List, Optional, Any
from ..graph.models import GraphData
from .held_karp import build_tsp_matrix

def run_brute_force_tsp(
    graph: GraphData,
    cities: Optional[List[str]] = None,
    max_cities: int = 10
) -> Dict[str, Any]:
    tracemalloc.start()
    start_time = time.perf_counter_ns()

    if not cities or len(cities) < 2:
        cities = [n.id for n in graph.nodes]

    n = len(cities)
    if n > max_cities:
        tracemalloc.stop()
        return {
            "status": "ERROR",
            "message": f"Brute Force TSP cannot run for n={n} (> {max_cities}) as factorial growth (n-1)! would freeze execution.",
            "algorithm": "Brute Force TSP",
            "execution_time_ms": 0.0,
            "tour": [],
            "total_cost": float("inf"),
            "permutations_evaluated": 0
        }

    dist_matrix, city_to_idx, idx_to_city = build_tsp_matrix(graph, cities)

    start_city = 0
    other_cities = list(range(1, n))

    best_tour: Optional[List[int]] = None
    best_cost = float("inf")
    permutations_evaluated = 0

    for perm in itertools.permutations(other_cities):
        permutations_evaluated += 1
        path = [start_city] + list(perm) + [start_city]
        cost = 0.0
        valid = True

        for i in range(len(path) - 1):
            d = dist_matrix[path[i]][path[i + 1]]
            if d == float("inf"):
                valid = False
                break
            cost += d

        if valid and cost < best_cost:
            best_cost = cost
            best_tour = path

    end_time = time.perf_counter_ns()
    _, peak_mem = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    exec_time_ms = round((end_time - start_time) / 1_000_000, 4)

    tour_labels = [idx_to_city[c] for c in best_tour] if best_tour else []

    return {
        "status": "SUCCESS" if best_cost < float("inf") else "NO_TOUR",
        "algorithm": "Brute Force TSP (Oracle)",
        "problem_type": "Traveling Salesperson Problem (TSP)",
        "theoretical_complexity": {
            "time": "O((n - 1)!)",
            "space": "O(n)"
        },
        "tour": tour_labels,
        "total_cost": round(best_cost, 2) if best_cost < float("inf") else None,
        "num_cities": n,
        "permutations_evaluated": permutations_evaluated,
        "execution_time_ms": exec_time_ms,
        "memory_peak_kb": round(peak_mem / 1024, 2)
    }
