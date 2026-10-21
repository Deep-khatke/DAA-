import json
from fastapi import APIRouter, HTTPException, Depends, Response
from sqlalchemy.orm import Session
from ..schemas.requests import BenchmarkRequest
from ..schemas.responses import BenchmarkResponse
from ..services.benchmark_service import BenchmarkService
from ..services.report_service import ReportService
from ..database.connection import get_db
from ..database.models import BenchmarkRecord

router = APIRouter(prefix="/benchmarks", tags=["Benchmarks"])

@router.post("/run", response_model=BenchmarkResponse)
def run_benchmark(req: BenchmarkRequest):
    try:
        res = BenchmarkService.run_benchmark(
            category=req.category,
            algorithms=req.algorithms,
            input_sizes=req.input_sizes,
            repetitions=req.repetitions,
            density=req.density,
            graph_type=req.graph_type,
            seed=req.seed or 42
        )
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Benchmark failed: {str(e)}")

@router.post("/export-csv")
def export_benchmark_csv(benchmark_data: dict):
    try:
        csv_content = ReportService.generate_benchmark_csv(benchmark_data)
        return Response(
            content=csv_content,
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=routex_benchmark.csv"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")

@router.get("")
def list_saved_benchmarks(db: Session = Depends(get_db)):
    records = db.query(BenchmarkRecord).order_by(BenchmarkRecord.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "name": r.name,
            "category": r.category,
            "algorithms": json.loads(r.algorithms),
            "density": r.density,
            "results": json.loads(r.results_json),
            "created_at": r.created_at.isoformat()
        }
        for r in records
    ]

@router.post("/save")
def save_benchmark(payload: dict, db: Session = Depends(get_db)):
    try:
        rec = BenchmarkRecord(
            name=payload.get("name", "Benchmark Run"),
            category=payload.get("category", "shortest_path"),
            algorithms=json.dumps(payload.get("algorithms", [])),
            min_size=min(payload.get("input_sizes", [5])),
            max_size=max(payload.get("input_sizes", [50])),
            density=float(payload.get("density", 0.35)),
            results_json=json.dumps(payload.get("results", {}))
        )
        db.add(rec)
        db.commit()
        db.refresh(rec)
        return {"id": rec.id, "message": "Benchmark saved successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save benchmark: {str(e)}")
