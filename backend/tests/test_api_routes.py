import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_overview_stats():
    response = client.get("/api/overview/stats")
    assert response.status_code == 200
    data = response.json()
    assert data["algorithms_implemented"] == 7
    assert "default_graph" in data

def test_scenario_retrieval():
    response = client.get("/api/graphs/scenario/city_navigation")
    assert response.status_code == 200
    data = response.json()
    assert len(data["nodes"]) == 6
    assert len(data["edges"]) == 9

def test_generate_graph():
    payload = {
        "num_nodes": 8,
        "edge_density": 0.4,
        "directed": False,
        "min_weight": 2.0,
        "max_weight": 25.0,
        "seed": 123
    }
    response = client.post("/api/graphs/generate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["nodes"]) == 8

def test_execute_dijkstra_endpoint():
    scenario = client.get("/api/graphs/scenario/city_navigation").json()
    payload = {
        "graph": scenario,
        "algorithm": "dijkstra",
        "source": "A",
        "target": "F",
        "record_trace": True
    }
    response = client.post("/api/algorithms/execute", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "SUCCESS"
    assert data["total_cost"] == 31.0
    assert len(data["steps"]) > 0

def test_compare_endpoint():
    scenario = client.get("/api/graphs/scenario/city_navigation").json()
    payload = {
        "graph": scenario,
        "problem_type": "shortest_path",
        "algorithms": ["Dijkstra", "Bellman-Ford", "A*"],
        "source": "A",
        "target": "F"
    }
    response = client.post("/api/algorithms/compare", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "Dijkstra" in data["results"]
    assert "A*" in data["results"]
    assert data["results"]["Dijkstra"]["total_cost"] == 31.0

def test_benchmark_endpoint():
    payload = {
        "category": "shortest_path",
        "algorithms": ["Dijkstra", "A*"],
        "input_sizes": [6, 10],
        "repetitions": 1,
        "density": 0.3
    }
    response = client.post("/api/benchmarks/run", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["series"]) == 2
    assert data["input_sizes"] == [6, 10]
