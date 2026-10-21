import pytest
from app.graph.models import Node, Edge, GraphData
from app.graph.generator import get_predefined_scenario, generate_random_graph
from app.graph.validator import validate_graph, ValidationError
from app.algorithms import (
    run_dijkstra,
    run_bellman_ford,
    run_floyd_warshall,
    run_astar,
    run_held_karp,
    run_branch_and_bound,
    run_brute_force_tsp
)

def test_graph_validation():
    # Valid graph
    g = get_predefined_scenario("city_navigation")
    valid, warnings = validate_graph(g)
    assert valid is True

    # Dangling edge
    bad_g = GraphData(
        nodes=[Node(id="A", label="A", x=0, y=0)],
        edges=[Edge(id="e1", source="A", target="B", weight=5)]
    )
    with pytest.raises(ValidationError):
        validate_graph(bad_g)

def test_dijkstra_correctness():
    g = get_predefined_scenario("city_navigation")
    res = run_dijkstra(g, source="A", target="F")
    assert res["status"] == "SUCCESS"
    assert res["total_cost"] == 31.0
    assert res["path"][0] == "A"
    assert res["path"][-1] == "F"
    assert len(res["steps"]) > 0

def test_bellman_ford_matches_dijkstra_on_positive_graph():
    g = get_predefined_scenario("city_navigation")
    dijkstra_res = run_dijkstra(g, source="A", target="F")
    bf_res = run_bellman_ford(g, source="A", target="F")

    assert bf_res["status"] == "SUCCESS"
    # Both must find an optimal path with identical minimum cost of 31.0
    assert bf_res["total_cost"] == dijkstra_res["total_cost"]
    assert bf_res["total_cost"] == 31.0

def test_bellman_ford_handles_negative_edge():
    g = get_predefined_scenario("negative_weights")
    bf_res = run_bellman_ford(g, source="S", target="D")
    assert bf_res["status"] == "SUCCESS"
    assert bf_res["total_cost"] == 6.0
    assert bf_res["path"] == ["S", "B", "A", "C", "D"]

def test_bellman_ford_detects_negative_cycle():
    g = get_predefined_scenario("negative_cycle")
    bf_res = run_bellman_ford(g, source="0", target="4")
    assert bf_res["status"] == "NEGATIVE_CYCLE"
    assert bf_res["has_negative_cycle"] is True

def test_floyd_warshall_all_pairs():
    g = get_predefined_scenario("city_navigation")
    fw_res = run_floyd_warshall(g, source="A", target="F")
    assert fw_res["status"] == "SUCCESS"
    assert fw_res["total_cost"] == 31.0
    assert fw_res["path"][0] == "A"
    assert fw_res["path"][-1] == "F"

def test_astar_heuristics():
    g = get_predefined_scenario("city_navigation")
    # Zero heuristic must match Dijkstra optimal cost
    astar_zero = run_astar(g, source="A", target="F", heuristic_type="zero")
    dijkstra_res = run_dijkstra(g, source="A", target="F")
    assert astar_zero["total_cost"] == dijkstra_res["total_cost"]

    # Euclidean heuristic must also find optimal shortest path
    astar_euclid = run_astar(g, source="A", target="F", heuristic_type="euclidean")
    assert astar_euclid["total_cost"] == dijkstra_res["total_cost"]
    assert astar_euclid["total_cost"] == 31.0

def test_tsp_algorithms_equivalence_oracle():
    # Use delivery_tsp scenario with 6 cities
    g = get_predefined_scenario("delivery_tsp")
    cities = [n.id for n in g.nodes]

    # Run Brute Force as Oracle
    bf_res = run_brute_force_tsp(g, cities=cities)
    assert bf_res["status"] == "SUCCESS"
    oracle_cost = bf_res["total_cost"]

    # Run Held-Karp DP
    hk_res = run_held_karp(g, cities=cities)
    assert hk_res["status"] == "SUCCESS"
    assert hk_res["total_cost"] == oracle_cost

    # Run Branch-and-Bound
    bb_res = run_branch_and_bound(g, cities=cities)
    assert bb_res["status"] == "SUCCESS"
    assert bb_res["total_cost"] == oracle_cost

    # Branch-and-bound must have performed non-zero pruning
    assert bb_res["pruned_nodes_count"] > 0
    assert bb_res["pruning_percentage"] > 0.0

def test_disconnected_graph():
    g = GraphData(
        nodes=[
            Node(id="A", label="A", x=0, y=0),
            Node(id="B", label="B", x=10, y=10),
            Node(id="C", label="C", x=50, y=50) # Disconnected
        ],
        edges=[
            Edge(id="e1", source="A", target="B", weight=5.0)
        ]
    )
    dijkstra_res = run_dijkstra(g, source="A", target="C")
    assert dijkstra_res["status"] == "NO_PATH"
    assert dijkstra_res["total_cost"] is None

def test_single_node_graph():
    g = GraphData(
        nodes=[Node(id="A", label="A", x=0, y=0)],
        edges=[]
    )
    dijkstra_res = run_dijkstra(g, source="A", target="A")
    assert dijkstra_res["status"] == "SUCCESS"
    assert dijkstra_res["total_cost"] == 0.0
    assert dijkstra_res["path"] == ["A"]
