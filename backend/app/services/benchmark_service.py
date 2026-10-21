import platform
import statistics
import time
from typing import Dict, Any, List
from ..graph.generator import generate_random_graph
from .execution_service import ExecutionService

class BenchmarkService:
    @staticmethod
    def run_benchmark(
        category: str,
        algorithms: List[str],
        input_sizes: List[int],
        repetitions: int = 3,
        density: float = 0.35,
        graph_type: str = "geometric",
        seed: int = 42
    ) -> Dict[str, Any]:
        series_data: Dict[str, Dict[str, List[Any]]] = {
            algo: {"times_ms": [], "operations": [], "memory_kb": []}
            for algo in algorithms
        }

        # Guard TSP input sizes
        if category == "tsp":
            input_sizes = [s for s in input_sizes if s <= 15]

        for size in input_sizes:
            # Generate reproducible test graph for this size
            test_graph = generate_random_graph(
                num_nodes=size,
                edge_density=density,
                directed=False,
                seed=seed + size,
                graph_type=graph_type
            )

            source_id = test_graph.nodes[0].id
            target_id = test_graph.nodes[-1].id
            city_ids = [n.id for n in test_graph.nodes]

            for algo in algorithms:
                # Skip brute force if size > 9 to avoid factorial freezing
                if "brute" in algo.lower() and size > 9:
                    series_data[algo]["times_ms"].append(None)
                    series_data[algo]["operations"].append(None)
                    series_data[algo]["memory_kb"].append(None)
                    continue

                # Warm-up run
                try:
                    ExecutionService.execute_algorithm(
                        graph=test_graph,
                        algorithm_name=algo,
                        source=source_id,
                        target=target_id,
                        cities=city_ids,
                        record_trace=False
                    )
                except Exception:
                    pass

                times = []
                ops_list = []
                mems = []

                for rep in range(max(1, repetitions)):
                    res = ExecutionService.execute_algorithm(
                        graph=test_graph,
                        algorithm_name=algo,
                        source=source_id,
                        target=target_id,
                        cities=city_ids,
                        record_trace=False
                    )

                    if res.get("status") == "SUCCESS":
                        times.append(res.get("execution_time_ms", 0.0))

                        # Determine primary operations metric
                        op_count = (
                            res.get("relaxations_count") or
                            res.get("states_computed") or
                            res.get("expanded_nodes_count") or
                            res.get("permutations_evaluated") or
                            res.get("comparisons_count") or
                            0
                        )
                        ops_list.append(op_count)
                        mems.append(res.get("memory_peak_kb", 0.0))

                if times:
                    median_time = round(statistics.median(times), 4)
                    median_ops = int(statistics.median(ops_list))
                    median_mem = round(statistics.median(mems), 2)

                    series_data[algo]["times_ms"].append(median_time)
                    series_data[algo]["operations"].append(median_ops)
                    series_data[algo]["memory_kb"].append(median_mem)
                else:
                    series_data[algo]["times_ms"].append(None)
                    series_data[algo]["operations"].append(None)
                    series_data[algo]["memory_kb"].append(None)

        formatted_series = [
            {
                "algorithm": algo,
                "times_ms": series_data[algo]["times_ms"],
                "operations": series_data[algo]["operations"],
                "memory_kb": series_data[algo]["memory_kb"]
            }
            for algo in algorithms
        ]

        return {
            "category": category,
            "input_sizes": input_sizes,
            "series": formatted_series,
            "repetitions": repetitions,
            "environment": {
                "python_version": platform.python_version(),
                "system": platform.system(),
                "machine": platform.machine(),
                "processor": platform.processor()
            }
        }
