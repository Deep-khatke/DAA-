import json
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from ..graph.models import GraphData
from ..graph.generator import generate_random_graph, get_predefined_scenario
from ..graph.validator import validate_graph, ValidationError
from ..schemas.requests import GenerateGraphRequest, SaveGraphRequest
from ..database.connection import get_db
from ..database.models import GraphRecord

router = APIRouter(prefix="/graphs", tags=["Graphs"])

@router.post("/generate", response_model=GraphData)
def generate_graph(req: GenerateGraphRequest):
    try:
        g = generate_random_graph(
            num_nodes=req.num_nodes,
            edge_density=req.edge_density,
            directed=req.directed,
            min_weight=req.min_weight,
            max_weight=req.max_weight,
            seed=req.seed,
            graph_type=req.graph_type,
            allow_negative=req.allow_negative
        )
        return g
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Graph generation failed: {str(e)}")

@router.get("/scenario/{scenario_id}", response_model=GraphData)
def get_scenario(scenario_id: str):
    g = get_predefined_scenario(scenario_id)
    return g

@router.post("/validate")
def validate(graph: GraphData):
    try:
        valid, warnings = validate_graph(graph)
        return {"valid": valid, "warnings": warnings}
    except ValidationError as ve:
        return {"valid": False, "error": ve.message, "code": ve.code, "warnings": []}

@router.get("")
def list_saved_graphs(db: Session = Depends(get_db)):
    records = db.query(GraphRecord).order_by(GraphRecord.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "name": r.name,
            "description": r.description,
            "graph": json.loads(r.graph_json),
            "created_at": r.created_at.isoformat()
        }
        for r in records
    ]

@router.post("")
def save_graph(req: SaveGraphRequest, db: Session = Depends(get_db)):
    try:
        # Check existing name
        existing = db.query(GraphRecord).filter(GraphRecord.name == req.name).first()
        if existing:
            existing.description = req.description or ""
            existing.graph_json = json.dumps(req.graph.model_dump())
            db.commit()
            return {"id": existing.id, "message": "Graph updated successfully"}

        rec = GraphRecord(
            name=req.name,
            description=req.description or "",
            graph_json=json.dumps(req.graph.model_dump())
        )
        db.add(rec)
        db.commit()
        db.refresh(rec)
        return {"id": rec.id, "message": "Graph saved successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save graph: {str(e)}")

@router.delete("/{graph_id}")
def delete_graph(graph_id: int, db: Session = Depends(get_db)):
    rec = db.query(GraphRecord).filter(GraphRecord.id == graph_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Graph not found")
    db.delete(rec)
    db.commit()
    return {"message": "Graph deleted successfully"}
