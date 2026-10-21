from typing import Dict, Any, List, Optional
from ..graph.models import GraphData
from ..graph.validator import validate_graph, ValidationError
from ..algorithms import (
    run_dijkstra,
    run_bellman_ford,
    run_floyd_warshall,
    run_astar,
    run_held_karp,
    run_branch_and_bound,
    run_brute_force_tsp
)

class ExecutionService:
    @staticmethod
    def execute_algorithm(
        graph: GraphData,
        algorithm_name: str,
        source: Optional[str] = None,
        target: Optional[str] = None,
        intermediate_stops: Optional[List[str]] = None,
        cities: Optional[List[str]] = None,
        heuristic: str = "euclidean",
        weight_attr: str = "weight",
        record_trace: bool = True
    ) -> Dict[str, Any]:
        # Validate graph
        valid, warnings = validate_graph(graph)

        algo_lower = algorithm_name.lower().replace(" ", "_").replace("-", "_")

        # Multi-stop routing support for shortest path algorithms
        if intermediate_stops and len(intermediate_stops) > 0 and source and target:
            stops = [source] + intermediate_stops + [target]
            combined_path = []
            combined_edges = []
            total_cost = 0.0
            combined_steps = []
            total_time_ms = 0.0
            total_nodes_visited = 0

            for i in range(len(stops) - 1):
                sub_source = stops[i]
                sub_target = stops[i + 1]
                sub_res = ExecutionService.execute_algorithm(
                    graph=graph,
                    algorithm_name=algorithm_name,
                    source=sub_source,
                    target=sub_target,
                    intermediate_stops=None,
                    heuristic=heuristic,
                    weight_attr=weight_attr,
                    record_trace=record_trace
                )

                if sub_res.get("status") != "SUCCESS":
                    return sub_res

                sub_path = sub_res.get("path", [])
                if i > 0 and len(sub_path) > 0:
                    combined_path.extend(sub_path[1:])
                else:
                    combined_path.extend(sub_path)

                combined_edges.extend(sub_res.get("edges_in_path", []))
                if sub_res.get("total_cost") is not None:
                    total_cost += sub_res["total_cost"]
                total_time_ms += sub_res.get("execution_time_ms", 0.0)
                total_nodes_visited += sub_res.get("nodes_visited_count", 0)
                combined_steps.extend(sub_res.get("steps", []))

            return {
                "status": "SUCCESS",
                "algorithm": f"{algorithm_name} (Multi-Stop Chain)",
                "problem_type": "Multi-Stop Shortest Path",
                "theoretical_complexity": {"time": "k × O(Shortest Path)", "space": "O(V + E)"},
                "path": combined_path,
                "edges_in_path": combined_edges,
                "total_cost": round(total_cost, 2),
                "execution_time_ms": round(total_time_ms, 4),
                "nodes_visited_count": total_nodes_visited,
                "steps": combined_steps,
                "warnings": warnings
            }

        # Single algorithm routing
        res: Dict[str, Any]
        if "dijkstra" in algo_lower:
            if not source:
                source = graph.nodes[0].id
            res = run_dijkstra(graph, source=source, target=target, weight_attr=weight_attr, record_trace=record_trace)
        elif "bellman" in algo_lower:
            if not source:
                source = graph.nodes[0].id
            res = run_bellman_ford(graph, source=source, target=target, weight_attr=weight_attr, record_trace=record_trace)
        elif "floyd" in algo_lower:
            res = run_floyd_warshall(graph, source=source, target=target, weight_attr=weight_attr, record_trace=record_trace)
        elif "astar" in algo_lower or "a*" in algo_lower:
            if not source:
                source = graph.nodes[0].id
            if not target:
                target = graph.nodes[-1].id
            res = run_astar(graph, source=source, target=target, heuristic_type=heuristic, weight_attr=weight_attr, record_trace=record_trace)
        elif "held_karp" in algo_lower or "dp" in algo_lower or "dynamic" in algo_lower:
            res = run_held_karp(graph, cities=cities, record_trace=record_trace)
        elif "branch" in algo_lower or "bound" in algo_lower:
            res = run_branch_and_bound(graph, cities=cities, record_trace=record_trace)
        elif "brute" in algo_lower:
            res = run_brute_force_tsp(graph, cities=cities)
        else:
            raise ValueError(f"Unknown algorithm: '{algorithm_name}'")

        res["warnings"] = warnings
        return res

    @staticmethod
    def compare_algorithms(
        graph: GraphData,
        problem_type: str,
        algorithms: List[str],
        source: Optional[str] = None,
        target: Optional[str] = None,
        cities: Optional[List[str]] = None,
        heuristic: str = "euclidean",
        weight_attr: str = "weight"
    ) -> Dict[str, Any]:
        results: Dict[str, Any] = {}
        fastest_algo = ""
        min_time = float("inf")

        for algo in algorithms:
            res = ExecutionService.execute_algorithm(
                graph=graph,
                algorithm_name=algo,
                source=source,
                target=target,
                cities=cities,
                heuristic=heuristic,
                weight_attr=weight_attr,
                record_trace=False
            )
            results[algo] = res

            if res.get("status") == "SUCCESS":
                t = res.get("execution_time_ms", float("inf"))
                if t < min_time:
                    min_time = t
                    fastest_algo = algo

        return {
            "problem_type": problem_type,
            "results": results,
            "fastest_algorithm": fastest_algo,
            "summary": {
                "total_algorithms_tested": len(algorithms),
                "fastest_time_ms": min_time if min_time != float("inf") else None,
                "node_count": len(graph.nodes),
                "edge_count": len(graph.edges)
            }
        }
