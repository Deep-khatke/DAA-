import math
import random
from typing import List, Optional, Tuple
from .models import Node, Edge, GraphData

def generate_random_graph(
    num_nodes: int = 10,
    edge_density: float = 0.3,
    directed: bool = False,
    min_weight: float = 1.0,
    max_weight: float = 50.0,
    seed: Optional[int] = None,
    graph_type: str = "geometric",  # "geometric", "grid", "random", "ring_lattice"
    allow_negative: bool = False
) -> GraphData:
    if seed is not None:
        random.seed(seed)

    nodes: List[Node] = []
    edges: List[Edge] = []

    # Canvas dimensions approx 900 x 600
    width = 850
    height = 550
    padding = 60

    if graph_type == "grid":
        cols = math.ceil(math.sqrt(num_nodes))
        rows = math.ceil(num_nodes / cols)
        dx = (width - 2 * padding) / max(1, cols - 1)
        dy = (height - 2 * padding) / max(1, rows - 1)
        for i in range(num_nodes):
            r = i // cols
            c = i % cols
            x = padding + c * dx + random.uniform(-10, 10)
            y = padding + r * dy + random.uniform(-10, 10)
            nodes.append(Node(id=f"N{i}", label=f"Loc {i}", x=round(x, 1), y=round(y, 1)))
    else:
        # Arrange in a pleasant layout or circular/geometric
        for i in range(num_nodes):
            angle = (2 * math.pi * i) / num_nodes
            radius = min(width, height) * 0.38
            cx, cy = width / 2, height / 2
            x = cx + radius * math.cos(angle) + random.uniform(-30, 30)
            y = cy + radius * math.sin(angle) + random.uniform(-30, 30)
            nodes.append(Node(id=f"N{i}", label=f"Loc {i}", x=round(x, 1), y=round(y, 1)))

    # Ensure connectedness first via a spanning backbone (tree)
    shuffled_indices = list(range(num_nodes))
    random.shuffle(shuffled_indices)
    edge_id_counter = 1

    for idx in range(1, num_nodes):
        u = shuffled_indices[idx]
        v = shuffled_indices[random.randint(0, idx - 1)]
        dist = math.hypot(nodes[u].x - nodes[v].x, nodes[u].y - nodes[v].y) / 10.0
        w = round(random.uniform(min_weight, max_weight) if min_weight != max_weight else dist, 1)
        if allow_negative and random.random() < 0.15:
            w = -round(random.uniform(1.0, 15.0), 1)
        edges.append(Edge(
            id=f"E{edge_id_counter}",
            source=nodes[u].id,
            target=nodes[v].id,
            weight=w,
            travel_time=round(w * 1.2, 1),
            cost=round(w * 0.8, 1),
            directed=directed
        ))
        edge_id_counter += 1

    # Add additional edges based on edge_density
    existing_pairs = set()
    for e in edges:
        existing_pairs.add((e.source, e.target))
        if not directed:
            existing_pairs.add((e.target, e.source))

    potential_pairs = []
    for i in range(num_nodes):
        for j in range(num_nodes):
            if i != j:
                if directed or i < j:
                    if (nodes[i].id, nodes[j].id) not in existing_pairs:
                        potential_pairs.append((nodes[i], nodes[j]))

    # Target extra edges
    max_possible_extra = len(potential_pairs)
    extra_count = int(max_possible_extra * min(1.0, max(0.0, edge_density)))
    random.shuffle(potential_pairs)

    for i in range(min(extra_count, len(potential_pairs))):
        n1, n2 = potential_pairs[i]
        dist = math.hypot(n1.x - n2.x, n1.y - n2.y) / 10.0
        w = round(random.uniform(min_weight, max_weight) if min_weight != max_weight else dist, 1)
        edges.append(Edge(
            id=f"E{edge_id_counter}",
            source=n1.id,
            target=n2.id,
            weight=w,
            travel_time=round(w * 1.2, 1),
            cost=round(w * 0.8, 1),
            directed=directed
        ))
        edge_id_counter += 1

    return GraphData(nodes=nodes, edges=edges, directed=directed)

def get_predefined_scenario(scenario_id: str) -> GraphData:
    scenarios = {
        "city_navigation": GraphData(
            nodes=[
                Node(id="A", label="Downtown Metro", x=120, y=280, color="#3b82f6"),
                Node(id="B", label="Financial Dist", x=280, y=140, color="#3b82f6"),
                Node(id="C", label="Midtown Mall", x=280, y=420, color="#3b82f6"),
                Node(id="D", label="Tech Park", x=480, y=180, color="#3b82f6"),
                Node(id="E", label="Harbor Port", x=500, y=400, color="#3b82f6"),
                Node(id="F", label="Suburban Heights", x=720, y=280, color="#10b981"),
            ],
            edges=[
                Edge(id="e1", source="A", target="B", weight=7.0, travel_time=12.0, cost=5.0),
                Edge(id="e2", source="A", target="C", weight=9.0, travel_time=14.0, cost=6.0),
                Edge(id="e3", source="B", target="C", weight=10.0, travel_time=8.0, cost=3.0),
                Edge(id="e4", source="B", target="D", weight=15.0, travel_time=20.0, cost=11.0),
                Edge(id="e5", source="C", target="E", weight=11.0, travel_time=15.0, cost=8.0),
                Edge(id="e6", source="D", target="E", weight=6.0, travel_time=10.0, cost=4.0),
                Edge(id="e7", source="D", target="F", weight=9.0, travel_time=11.0, cost=7.0),
                Edge(id="e8", source="E", target="F", weight=13.0, travel_time=18.0, cost=9.0),
                Edge(id="e9", source="A", target="D", weight=22.0, travel_time=30.0, cost=18.0),
            ],
            directed=False
        ),
        "emergency_routing": GraphData(
            nodes=[
                Node(id="HOSP", label="Central Hospital", x=120, y=300, color="#ef4444"),
                Node(id="J1", label="Intersection 1", x=280, y=160, color="#64748b"),
                Node(id="J2", label="Intersection 2", x=300, y=440, color="#64748b"),
                Node(id="J3", label="Highway Junction", x=480, y=160, color="#64748b"),
                Node(id="J4", label="Bridge Overpass", x=490, y=420, color="#64748b"),
                Node(id="SCENE", label="Emergency Scene", x=700, y=290, color="#f59e0b"),
            ],
            edges=[
                Edge(id="e1", source="HOSP", target="J1", weight=4.0, travel_time=4.0, cost=2.0),
                Edge(id="e2", source="HOSP", target="J2", weight=6.0, travel_time=6.0, cost=3.0),
                Edge(id="e3", source="J1", target="J3", weight=8.0, travel_time=8.0, cost=4.0),
                Edge(id="e4", source="J2", target="J4", weight=5.0, travel_time=5.0, cost=3.0),
                Edge(id="e5", source="J1", target="J4", weight=12.0, travel_time=15.0, cost=8.0),
                Edge(id="e6", source="J3", target="SCENE", weight=9.0, travel_time=9.0, cost=5.0),
                Edge(id="e7", source="J4", target="SCENE", weight=14.0, travel_time=14.0, cost=7.0),
                Edge(id="e8", source="J3", target="J4", weight=7.0, travel_time=7.0, cost=4.0),
            ],
            directed=False
        ),
        "delivery_tsp": GraphData(
            nodes=[
                Node(id="DEPOT", label="Main Logistics Hub", x=400, y=300, color="#8b5cf6"),
                Node(id="C1", label="North Retailer", x=400, y=100, color="#06b6d4"),
                Node(id="C2", label="East Warehouse", x=680, y=220, color="#06b6d4"),
                Node(id="C3", label="South Distribution", x=600, y=480, color="#06b6d4"),
                Node(id="C4", label="Southwest Depot", x=220, y=480, color="#06b6d4"),
                Node(id="C5", label="West Supermarket", x=140, y=220, color="#06b6d4"),
            ],
            edges=[
                # Complete or dense connections for delivery
                Edge(id="t1", source="DEPOT", target="C1", weight=10.0),
                Edge(id="t2", source="DEPOT", target="C2", weight=15.0),
                Edge(id="t3", source="DEPOT", target="C3", weight=12.0),
                Edge(id="t4", source="DEPOT", target="C4", weight=11.0),
                Edge(id="t5", source="DEPOT", target="C5", weight=14.0),
                Edge(id="t6", source="C1", target="C2", weight=13.0),
                Edge(id="t7", source="C2", target="C3", weight=11.0),
                Edge(id="t8", source="C3", target="C4", weight=17.0),
                Edge(id="t9", source="C4", target="C5", weight=12.0),
                Edge(id="t10", source="C5", target="C1", weight=16.0),
                Edge(id="t11", source="C1", target="C3", weight=24.0),
                Edge(id="t12", source="C2", target="C4", weight=22.0),
                Edge(id="t13", source="C3", target="C5", weight=20.0),
                Edge(id="t14", source="C4", target="C1", weight=21.0),
                Edge(id="t15", source="C5", target="C2", weight=25.0),
            ],
            directed=False
        ),
        "negative_weights": GraphData(
            nodes=[
                Node(id="S", label="Source S", x=120, y=280, color="#3b82f6"),
                Node(id="A", label="Checkpoint A", x=340, y=140, color="#64748b"),
                Node(id="B", label="Checkpoint B", x=340, y=420, color="#64748b"),
                Node(id="C", label="Checkpoint C", x=560, y=140, color="#64748b"),
                Node(id="D", label="Destination D", x=720, y=280, color="#10b981"),
            ],
            edges=[
                # Demonstrates Dijkstra failing with negative weight
                Edge(id="n1", source="S", target="A", weight=4.0, directed=True),
                Edge(id="n2", source="S", target="B", weight=3.0, directed=True),
                Edge(id="n3", source="A", target="C", weight=2.0, directed=True),
                Edge(id="n4", source="B", target="A", weight=-2.0, directed=True), # Negative edge
                Edge(id="n5", source="C", target="D", weight=3.0, directed=True),
                Edge(id="n6", source="B", target="D", weight=10.0, directed=True),
            ],
            directed=True
        ),
        "negative_cycle": GraphData(
            nodes=[
                Node(id="0", label="Node 0", x=150, y=280, color="#3b82f6"),
                Node(id="1", label="Node 1", x=350, y=160, color="#ef4444"),
                Node(id="2", label="Node 2", x=550, y=160, color="#ef4444"),
                Node(id="3", label="Node 3", x=450, y=380, color="#ef4444"),
                Node(id="4", label="Destination", x=720, y=280, color="#10b981"),
            ],
            edges=[
                Edge(id="c1", source="0", target="1", weight=5.0, directed=True),
                Edge(id="c2", source="1", target="2", weight=1.0, directed=True),
                Edge(id="c3", source="2", target="3", weight=-3.0, directed=True),
                Edge(id="c4", source="3", target="1", weight=-1.0, directed=True), # Cycle sum: 1 + (-3) + (-1) = -3 < 0
                Edge(id="c5", source="2", target="4", weight=4.0, directed=True),
            ],
            directed=True
        )
    }
    return scenarios.get(scenario_id, scenarios["city_navigation"])
