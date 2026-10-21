import json
from fastapi import APIRouter, HTTPException, Depends, Response
from sqlalchemy.orm import Session
from ..schemas.requests import SaveExperimentRequest
from ..services.report_service import ReportService
from ..database.connection import get_db
from ..database.models import ExperimentRecord

router = APIRouter(prefix="/experiments", tags=["Experiments"])

@router.get("")
def list_experiments(db: Session = Depends(get_db)):
    records = db.query(ExperimentRecord).order_by(ExperimentRecord.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "title": r.title,
            "problem_type": r.problem_type,
            "algorithms_run": json.loads(r.algorithms_run),
            "summary": r.summary,
            "results": json.loads(r.results_json),
            "created_at": r.created_at.isoformat()
        }
        for r in records
    ]

@router.post("")
def save_experiment(req: SaveExperimentRequest, db: Session = Depends(get_db)):
    try:
        rec = ExperimentRecord(
            title=req.title,
            problem_type=req.problem_type,
            algorithms_run=json.dumps(req.algorithms_run),
            summary=req.summary or "",
            results_json=json.dumps(req.results)
        )
        db.add(rec)
        db.commit()
        db.refresh(rec)
        return {"id": rec.id, "message": "Experiment saved successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save experiment: {str(e)}")

@router.get("/{experiment_id}")
def get_experiment(experiment_id: int, db: Session = Depends(get_db)):
    rec = db.query(ExperimentRecord).filter(ExperimentRecord.id == experiment_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Experiment not found")
    return {
        "id": rec.id,
        "title": rec.title,
        "problem_type": rec.problem_type,
        "algorithms_run": json.loads(rec.algorithms_run),
        "summary": rec.summary,
        "results": json.loads(rec.results_json),
        "created_at": rec.created_at.isoformat()
    }

@router.delete("/{experiment_id}")
def delete_experiment(experiment_id: int, db: Session = Depends(get_db)):
    rec = db.query(ExperimentRecord).filter(ExperimentRecord.id == experiment_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Experiment not found")
    db.delete(rec)
    db.commit()
    return {"message": "Experiment deleted successfully"}

@router.get("/{experiment_id}/export")
def export_experiment(experiment_id: int, db: Session = Depends(get_db)):
    rec = db.query(ExperimentRecord).filter(ExperimentRecord.id == experiment_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Experiment not found")

    data = {
        "title": rec.title,
        "problem_type": rec.problem_type,
        "algorithms_run": json.loads(rec.algorithms_run),
        "summary": rec.summary,
        "results": json.loads(rec.results_json)
    }
    md_content = ReportService.generate_experiment_markdown(data)
    return Response(
        content=md_content,
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename=experiment_{experiment_id}.md"}
    )
