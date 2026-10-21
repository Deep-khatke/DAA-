from .routes import router as graphs_router
from .algorithms import router as algorithms_router
from .benchmarks import router as benchmarks_router
from .experiments import router as experiments_router

__all__ = ["graphs_router", "algorithms_router", "benchmarks_router", "experiments_router"]
