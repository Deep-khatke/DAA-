from fastapi import APIRouter, HTTPException
from ..schemas.requests import AlgorithmExecutionRequest, ComparisonRequest
from ..schemas.responses import AlgorithmResult, ComparisonResult
from ..services.execution_service import ExecutionService
from ..graph.validator import ValidationError

router = APIRouter(prefix="/algorithms", tags=["Algorithms"])

@router.post("/execute", response_model=AlgorithmResult)
def execute_algorithm(req: AlgorithmExecutionRequest):
    try:
        res = ExecutionService.execute_algorithm(
            graph=req.graph,
            algorithm_name=req.algorithm,
            source=req.source,
            target=req.target,
            intermediate_stops=req.intermediate_stops,
            cities=req.cities,
            heuristic=req.heuristic or "euclidean",
            weight_attr=req.weight_attribute or "weight",
            record_trace=req.record_trace
        )
        return res
    except ValidationError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Algorithm execution failed: {str(e)}")

@router.post("/compare", response_model=ComparisonResult)
def compare_algorithms(req: ComparisonRequest):
    try:
        res = ExecutionService.compare_algorithms(
            graph=req.graph,
            problem_type=req.problem_type,
            algorithms=req.algorithms,
            source=req.source,
            target=req.target,
            cities=req.cities,
            heuristic=req.heuristic or "euclidean",
            weight_attr=req.weight_attribute or "weight"
        )
        return res
    except ValidationError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")
