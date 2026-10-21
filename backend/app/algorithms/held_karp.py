import time
import tracemalloc
from typing import Dict, List, Optional, Any, Tuple
from ..graph.models import GraphData
from .floyd_warshall import run_floyd_warshall

def build_tsp_matrix(graph: GraphData, city_ids: List[str]) -> Tuple[List[List[float]], Dict[str, int], Dict[int, str]]:
    n = len(city_ids)
    city_to_idx = {cid: i for i, cid in enumerate(city_ids)}
    idx_to_city = {i: cid for i, cid in enumerate(city_ids)}

    # Run Floyd-Warshall to get shortest paths between all pairs of nodes
    fw_res = run_floyd_warshall(graph, record_trace=False)
    fw_matrix = fw_res["matrix"]
    fw_labels = fw_res["node_labels"]
    fw_map = {lbl: i for i, lbl in enumerate(fw_labels)}

    dist = [[float("inf")] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i == j:
                dist[i][j] = 0.0
            else:
                u_fw = fw_map.get(city_ids[i])
                v_fw = fw_map.get(city_ids[j])
                if u_fw is not None and v_fw is not None:
                    val = fw_matrix[u_fw][v_fw]
                    dist[i][j] = val if val is not None else float("inf")

    return dist, city_to_idx, idx_to_city

def run_held_karp(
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
    if n > 18:
        tracemalloc.stop()
        return {
            "status": "ERROR",
            "message": f"Held-Karp DP cannot run on {n} cities due to O(n²·2ⁿ) memory/time constraints. Maximum recommended is 16 cities.",
            "algorithm": "Held-Karp Dynamic Programming",
            "problem_type": "Traveling Salesperson Problem (TSP)",
            "theoretical_complexity": {
                "time": "O(n² · 2ⁿ)",
                "space": "O(n · 2ⁿ)"
            },
            "execution_time_ms": 0.0,
            "tour": [],
            "total_cost": None,
            "states_computed": 0,
            "steps": []
        }

    dist_matrix, city_to_idx, idx_to_city = build_tsp_matrix(graph, cities)

    # dp[mask][i]: min cost to visit cities in mask, ending at city i
    # mask is an integer where k-th bit is 1 if city k is visited
    # Starting city is index 0
    start_city = 0
    num_states = 1 << n
    dp = [[float("inf")] * n for _ in range(num_states)]
    parent = [[-1] * n for _ in range(num_states)]

    # Base case: visited only start_city
    dp[1 << start_city][start_city] = 0.0

    steps: List[Dict[str, Any]] = []
    states_computed = 1
    subproblems_evaluated = 0

    if record_trace:
        steps.append({
            "step_number": 1,
            "description": f"Held-Karp initialized. Subproblem subset size 1: Base case at start city '{idx_to_city[start_city]}'. Mask: 0b{1:0{n}b}.",
            "current_city": idx_to_city[start_city],
            "visited_subset": [idx_to_city[start_city]],
            "mask": 1 << start_city,
            "cost_so_far": 0.0
        })

    # Iterate over subset sizes from 2 to n
    for size in range(2, n + 1):
        # Enumerate masks with 'size' bits set and starting city bit set
        for mask in range(1 << n):
            if (mask & (1 << start_city)) == 0:
                continue
            if bin(mask).count("1") != size:
                continue

            for u in range(n):
                if (mask & (1 << u)) == 0 or u == start_city:
                    continue

                prev_mask = mask ^ (1 << u)
                for v in range(n):
                    if (prev_mask & (1 << v)) == 0:
                        continue
                    subproblems_evaluated += 1
                    cost = dp[prev_mask][v] + dist_matrix[v][u]
                    if cost < dp[mask][u]:
                        dp[mask][u] = cost
                        parent[mask][u] = v
                        states_computed += 1

                        if record_trace and len(steps) < max_steps and (size <= 3 or size == n):
                            visited_cities = [idx_to_city[c] for c in range(n) if (mask & (1 << c))]
                            steps.append({
                                "step_number": len(steps) + 1,
                                "description": f"[Subset size {size}] dp(mask={bin(mask)[2:].zfill(n)}, end={idx_to_city[u]}): Min cost updated to {cost:.1f} via {idx_to_city[v]}.",
                                "current_city": idx_to_city[u],
                                "visited_subset": visited_cities,
                                "mask": mask,
                                "cost_so_far": cost
                            })

    # Find optimal completion back to start city
    final_mask = (1 << n) - 1
    optimal_cost = float("inf")
    last_city = -1

    for u in range(n):
        if u != start_city:
            tour_cost = dp[final_mask][u] + dist_matrix[u][start_city]
            if tour_cost < optimal_cost:
                optimal_cost = tour_cost
                last_city = u

    # Reconstruct tour
    tour = []
    if last_city != -1 and optimal_cost < float("inf"):
        curr_mask = final_mask
        curr_u = last_city
        reversed_path = []
        while curr_u != -1:
            reversed_path.append(idx_to_city[curr_u])
            p = parent[curr_mask][curr_u]
            curr_mask = curr_mask ^ (1 << curr_u)
            curr_u = p
        tour = list(reversed(reversed_path))
        tour.append(idx_to_city[start_city])

    end_time = time.perf_counter_ns()
    _, peak_mem = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    exec_time_ms = round((end_time - start_time) / 1_000_000, 4)

    return {
        "status": "SUCCESS" if optimal_cost < float("inf") else "NO_TOUR",
        "algorithm": "Held-Karp Dynamic Programming",
        "problem_type": "Traveling Salesperson Problem (TSP)",
        "theoretical_complexity": {
            "time": "O(n² · 2ⁿ)",
            "space": "O(n · 2ⁿ)"
        },
        "tour": tour,
        "total_cost": round(optimal_cost, 2) if optimal_cost < float("inf") else None,
        "num_cities": n,
        "states_computed": states_computed,
        "subproblems_evaluated": subproblems_evaluated,
        "execution_time_ms": exec_time_ms,
        "memory_peak_kb": round(peak_mem / 1024, 2),
        "steps": steps
    }
