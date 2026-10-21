import io
import csv
import json
from typing import Dict, Any

class ReportService:
    @staticmethod
    def generate_benchmark_csv(benchmark_data: Dict[str, Any]) -> str:
        output = io.StringIO()
        writer = csv.writer(output)

        input_sizes = benchmark_data.get("input_sizes", [])
        series = benchmark_data.get("series", [])

        # Write metadata
        writer.writerow(["RouteX Benchmark Report"])
        writer.writerow(["Category", benchmark_data.get("category", "")])
        writer.writerow(["Repetitions", benchmark_data.get("repetitions", 1)])
        writer.writerow([])

        # Header: Size, Algo1_Time_ms, Algo1_Ops, Algo1_Mem_KB, ...
        header = ["Input_Size"]
        for s in series:
            name = s["algorithm"]
            header.extend([f"{name}_Time_ms", f"{name}_Operations", f"{name}_Mem_KB"])
        writer.writerow(header)

        for i, sz in enumerate(input_sizes):
            row = [sz]
            for s in series:
                times = s.get("times_ms", [])
                ops = s.get("operations", [])
                mems = s.get("memory_kb", [])
                row.append(times[i] if i < len(times) else "")
                row.append(ops[i] if i < len(ops) else "")
                row.append(mems[i] if i < len(mems) else "")
            writer.writerow(row)

        return output.getvalue()

    @staticmethod
    def generate_experiment_markdown(experiment_data: Dict[str, Any]) -> str:
        lines = [
            f"# RouteX Experiment Report: {experiment_data.get('title', 'Experiment')}",
            f"**Problem Type:** {experiment_data.get('problem_type', '')}",
            f"**Algorithms Evaluated:** {', '.join(experiment_data.get('algorithms_run', []))}",
            "",
            "## Summary",
            experiment_data.get('summary', 'No summary provided.'),
            "",
            "## Results Data",
            "```json",
            json.dumps(experiment_data.get("results", {}), indent=2),
            "```"
        ]
        return "\n".join(lines)
