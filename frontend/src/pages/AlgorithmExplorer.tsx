import React, { useState } from 'react';
import {
  BookOpen,
  Code2,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Building,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export const AlgorithmExplorer: React.FC = () => {
  const [selectedAlgo, setSelectedAlgo] = useState<string>('dijkstra');

  const algorithmsData: Record<string, any> = {
    dijkstra: {
      name: "Dijkstra's Algorithm",
      subtitle: 'Greedy Single-Source Shortest Path (Binary Min-Heap)',
      badge: 'Greedy Strategy',
      badgeColor: 'bg-blue-500/10 text-cyan-400 border-blue-500/30',
      intuition:
        "Dijkstra's algorithm greedily expands the frontier of known shortest paths. Starting from the source node with distance 0 and all other nodes at infinity, it always extracts the node with the minimum tentative distance from a min-heap priority queue. Once extracted, this distance is guaranteed to be optimal (for non-negative weights). All adjacent neighbors are relaxed: if the path through the current node improves the tentative distance to a neighbor, its distance and parent pointer are updated in the priority queue.",
      pseudocode: `function DIJKSTRA(Graph G, Source s):
    dist = map with default infinity
    parent = map with default null
    visited = empty set
    dist[s] = 0
    
    pq = PriorityQueue()
    pq.push(s, priority=0)
    
    while pq is not empty:
        u = pq.extract_min()
        if u in visited: continue
        visited.add(u)
        
        for neighbor (v, weight) in G.adj[u]:
            if v not in visited:
                new_dist = dist[u] + weight
                if new_dist < dist[v]:
                    dist[v] = new_dist
                    parent[v] = u
                    pq.push(v, priority=new_dist)
                    
    return dist, parent`,
      complexityDerivation: [
        'Heap Insertions / Extractions: Each vertex V is extracted from the min-heap at most once. Extract-min takes O(log V) time, totaling O(V log V).',
        'Edge Relaxations: Every edge E is examined once in a directed graph (twice in undirected). Updating the priority queue (decrease-key or lazy re-insertion) takes O(log V) time, totaling O(E log V).',
        'Overall Time Complexity: O((V + E) log V). With Fibonacci heaps, this can theoretically be improved to O(E + V log V).',
        'Auxiliary Space: O(V + E) to store the priority queue, distance map, parent pointers, and adjacency list.'
      ],
      advantages: [
        'Guaranteed mathematically optimal shortest paths for non-negative weights.',
        'Extremely efficient with binary heaps: solves 100,000-node networks in milliseconds.',
        'Can terminate early as soon as the target node is extracted from the priority queue.'
      ],
      limitations: [
        'Cannot handle negative edge weights; once a node is marked visited, Dijkstra assumes its shortest path is settled and will fail to detect cheaper routes via negative edges.',
        'Does not detect negative weight cycles.'
      ],
      applications: [
        'GPS Navigation systems (Google Maps, Waze) for highway and city routing.',
        'Open Shortest Path First (OSPF) and IS-IS internet routing protocols.',
        'Robotics motion planning and pipe routing networks.'
      ]
    },
    bellman_ford: {
      name: 'Bellman-Ford Algorithm',
      subtitle: 'Dynamic Programming Edge Relaxation with Negative Cycle Detection',
      badge: 'Dynamic Relaxation',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      intuition:
        'Bellman-Ford iteratively relaxes every edge in the graph up to V - 1 times. Since a simple shortest path in a graph with V vertices contains at most V - 1 edges, V - 1 complete passes over all edges are guaranteed to propagate the optimal distances to all reachable nodes. A final V-th pass is performed: if any edge can still be relaxed, the graph contains a negative weight cycle reachable from the source.',
      pseudocode: `function BELLMAN_FORD(Graph G, Source s):
    dist = map with default infinity
    parent = map with default null
    dist[s] = 0
    
    // Pass 1 to V - 1
    for i from 1 to |V| - 1:
        updated = false
        for each edge (u, v, weight) in G.edges:
            if dist[u] != infinity and dist[u] + weight < dist[v]:
                dist[v] = dist[u] + weight
                parent[v] = u
                updated = true
        if not updated: break // Early termination optimization
        
    // Negative Cycle Check (Pass V)
    for each edge (u, v, weight) in G.edges:
        if dist[u] != infinity and dist[u] + weight < dist[v]:
            return "NEGATIVE_CYCLE_DETECTED"
            
    return dist, parent`,
      complexityDerivation: [
        'Outer loop runs up to V - 1 times.',
        'Inner loop iterates through all E edges in the graph.',
        'Total Work: (V - 1) × E = O(V · E).',
        'Auxiliary Space: O(V) for the distance array and parent pointers.'
      ],
      advantages: [
        'Operates correctly on graphs with negative edge weights.',
        'Reliably detects and isolates negative weight cycles.',
        'Early termination optimization stops early if a pass produces zero relaxations.'
      ],
      limitations: [
        'Significantly slower than Dijkstra on large sparse graphs: O(VE) vs O(E log V).',
        'If a negative cycle exists reachable to the destination, shortest path distance is unbounded (-infinity).'
      ],
      applications: [
        'Routing Information Protocol (RIP) in computer networks.',
        'Currency arbitrage detection in financial markets (modeling log exchange rates as negative edge weights).',
        'Supply chain logistics where discounts or rebates model negative costs.'
      ]
    },
    floyd_warshall: {
      name: 'Floyd-Warshall Algorithm',
      subtitle: 'All-Pairs Shortest Path Dynamic Programming (Cubic)',
      badge: 'All-Pairs DP',
      badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      intuition:
        'Floyd-Warshall computes the shortest path between every pair of vertices (u, v) using intermediate nodes. Let dist[i][j][k] be the shortest path from i to j using only intermediate nodes from {1, 2, ..., k}. In the k-th iteration, we check if routing through node k shortens the distance from i to j: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).',
      pseudocode: `function FLOYD_WARSHALL(Graph G):
    n = |V|
    dist = n x n matrix initialized to infinity
    next = n x n matrix initialized to null
    
    for i from 1 to n: dist[i][i] = 0
    for each edge (u, v, weight) in G.edges:
        dist[u][v] = weight
        next[u][v] = v
        
    for k from 1 to n: // Intermediate node
        for i from 1 to n: // Source
            for j from 1 to n: // Destination
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
                    next[i][j] = next[i][k]
                    
    // Check diagonal for negative cycle
    for i from 1 to n:
        if dist[i][i] < 0: return "NEGATIVE_CYCLE"
        
    return dist, next`,
      complexityDerivation: [
        'Three nested loops: outer loop k runs V times, middle loop i runs V times, inner loop j runs V times.',
        'Total operations: V × V × V = O(V³).',
        'Space Complexity: O(V²) for the distance matrix and next-hop matrix.'
      ],
      advantages: [
        'Computes all-pairs shortest paths in a single concise algorithm.',
        'Extremely cache-friendly matrix operations.',
        'Detects negative cycles across the entire graph by checking if dist[i][i] < 0.'
      ],
      limitations: [
        'Cubic time complexity O(V³) makes it unsuitable for large graphs (e.g., V > 1000).',
        'Quadratic space O(V²) can consume significant memory for dense networks.'
      ],
      applications: [
        'Computing transitive closure of graphs (Warshall algorithm).',
        'Dense urban road distance matrices for logistics routing.',
        'Inverting real matrices and network centralities.'
      ]
    },
    astar: {
      name: 'A* Heuristic Search',
      subtitle: 'Informed Heuristic Best-First Path Search',
      badge: 'f(n) = g(n) + h(n)',
      badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
      intuition:
        'A* enhances Dijkstra by combining the exact path cost g(n) accumulated from the source with a heuristic estimate h(n) of the remaining cost to the goal. Nodes are prioritized based on f(n) = g(n) + h(n). If the heuristic h(n) is admissible (never overestimates the true cost) and consistent, A* guarantees the optimal shortest path while exploring far fewer states than blind search.',
      pseudocode: `function ASTAR(Graph G, Source s, Target t, Heuristic h):
    g_score = map with default infinity
    f_score = map with default infinity
    parent = map with default null
    closed_set = empty set
    
    g_score[s] = 0
    f_score[s] = h(s, t)
    
    pq = PriorityQueue()
    pq.push(s, priority=f_score[s])
    
    while pq is not empty:
        u = pq.extract_min()
        if u == t: return reconstruct_path(parent, t)
        closed_set.add(u)
        
        for neighbor (v, weight) in G.adj[u]:
            if v in closed_set: continue
            tentative_g = g_score[u] + weight
            if tentative_g < g_score[v]:
                parent[v] = u
                g_score[v] = tentative_g
                f_score[v] = tentative_g + h(v, t)
                pq.push(v, priority=f_score[v])`,
      complexityDerivation: [
        'Best Case: O(d) search depth when the heuristic is perfectly informed.',
        'Worst Case: O(b^d) or O((V + E) log V) on graphs when the heuristic provides zero information (collapsing to Dijkstra).',
        'Space Complexity: O(V) to maintain the priority queue, open list, and closed set.'
      ],
      advantages: [
        'Consistently expands significantly fewer nodes than Dijkstra.',
        'Admissible heuristics guarantee 100% optimal solutions.',
        'Flexible: can swap heuristics (Euclidean, Manhattan) depending on grid geometry.'
      ],
      limitations: [
        'Requires geometric or domain knowledge to construct an effective heuristic.',
        'Higher per-node computational overhead computing distance heuristics.'
      ],
      applications: [
        'Video game NPC pathfinding (NavMesh navigation).',
        'Autonomous driving trajectory planning.',
        'Robotic arm obstacle avoidance.'
      ]
    },
    held_karp: {
      name: 'Held-Karp Dynamic Programming',
      subtitle: 'Exact TSP Solver via Bitmask Subset Dynamic Programming',
      badge: 'O(n² · 2ⁿ)',
      badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
      intuition:
        'The Traveling Salesperson Problem (TSP) is NP-hard. Brute force requires evaluating (n-1)! permutations. Held-Karp uses dynamic programming with bitmasks to solve TSP in O(n² · 2ⁿ) time. The subproblem state is defined as dp[mask][u]: the minimum cost of visiting the subset of cities represented by the bitmask mask, ending at city u. Transitions are computed by adding one unvisited city at a time.',
      pseudocode: `function HELD_KARP(DistanceMatrix dist, n):
    // dp[mask][u]: min cost to visit cities in mask, ending at u
    dp = 2^n x n matrix initialized to infinity
    parent = 2^n x n matrix initialized to -1
    
    start_city = 0
    dp[1 << start_city][start_city] = 0
    
    for size from 2 to n:
        for each mask of size 'size' containing start_city:
            for each u in mask (u != start_city):
                prev_mask = mask ^ (1 << u)
                for each v in prev_mask:
                    cost = dp[prev_mask][v] + dist[v][u]
                    if cost < dp[mask][u]:
                        dp[mask][u] = cost
                        parent[mask][u] = v
                        
    final_mask = (1 << n) - 1
    optimal_cost = min over u of (dp[final_mask][u] + dist[u][start_city])
    return optimal_cost, reconstruct_tour(parent)`,
      complexityDerivation: [
        'Number of subproblems: 2ⁿ subsets × n possible ending cities = n · 2ⁿ states.',
        'Transitions per state: each state considers transitions from up to n previous cities.',
        'Total Time Complexity: O(n² · 2ⁿ). For n=15, 15² × 2¹⁵ ≈ 7.3 million operations (computed in < 50ms), compared to 14! ≈ 87 billion for brute force!',
        'Space Complexity: O(n · 2ⁿ) to store the DP table and parent reconstruction pointers.'
      ],
      advantages: [
        'Exact, guaranteed globally optimal TSP tour.',
        'Exponentially faster than naive brute-force factorial permutation.',
        'Predictable runtime and memory footprint.'
      ],
      limitations: [
        'Memory usage scales as O(n · 2ⁿ); generally limited to n ≤ 20 on commodity RAM.',
        'Computation becomes intractable for n > 22.'
      ],
      applications: [
        'Optimizing drill press movements in printed circuit board (PCB) manufacturing.',
        'Genome sequencing (fragment assembly modeled as TSP).',
        'Regional delivery fleet routing with depot return.'
      ]
    },
    branch_and_bound: {
      name: 'Branch-and-Bound TSP',
      subtitle: 'Systematic State-Space Tree Search with Admissible Lower Bounds',
      badge: 'State-Space Pruning',
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      intuition:
        'Branch-and-Bound solves TSP by systematically expanding a state-space tree where each branch represents an assignment of the next city to visit. For each partial tour, a mathematically admissible lower bound is calculated. If a branch’s lower bound is greater than or equal to the incumbent (best complete tour found so far), the entire subtree is pruned, eliminating billions of potential permutations without evaluating them.',
      pseudocode: `function BRANCH_AND_BOUND_TSP(DistanceMatrix dist, n):
    best_tour = null
    best_cost = infinity
    
    root = Node(path=[0], cost=0, lb=compute_lower_bound([0]))
    pq = PriorityQueue()
    pq.push(root, priority=root.lb)
    
    while pq is not empty:
        node = pq.extract_min()
        
        // Prune if lower bound cannot beat best tour
        if node.lb >= best_cost: continue
        
        if len(node.path) == n:
            tour_cost = node.cost + dist[node.path[-1]][0]
            if tour_cost < best_cost:
                best_cost = tour_cost
                best_tour = node.path + [0]
            continue
            
        for each unvisited city v:
            child_cost = node.cost + dist[node.path[-1]][v]
            child_path = node.path + [v]
            child_lb = compute_lower_bound(child_path)
            
            if child_lb < best_cost:
                pq.push(Node(child_path, child_cost, child_lb))
                
    return best_tour, best_cost`,
      complexityDerivation: [
        'Worst Case: O(n!) when pruning fails completely (e.g., highly symmetric adversarial graphs).',
        'Best / Average Case: O(cⁿ) where c << n due to aggressive bounding. On Euclidean instances, typically prunes over 85% to 95% of states.',
        'Space Complexity: O(n · b) for depth-first or O(expanded nodes) for best-first frontier.'
      ],
      advantages: [
        'Returns exact global optimum like Held-Karp.',
        'Often finishes in a fraction of Held-Karp time when pruning is effective.',
        'Low memory overhead when search strategy is prioritized depth-first.'
      ],
      limitations: [
        'Runtime variance is high: dependent on graph topology and initial incumbent.',
        'Worst-case factorial time complexity.'
      ],
      applications: [
        'Commercial route planning software and integer linear programming solvers (e.g., Gurobi, CPLEX).',
        'Robotic pick-and-place optimization in warehouses.',
        'Airline scheduling and crew pairing.'
      ]
    }
  };

  const current = algorithmsData[selectedAlgo];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-cyan-400 border border-blue-500/30">
          <BookOpen className="w-3.5 h-3.5" />
          Educational Algorithm Reference Encyclopedia
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Algorithm Theory, Mathematics & Pseudocode
        </h1>
        <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
          Comprehensive university reference covering intuition, formal pseudocode, step-by-step mathematical complexity derivations, and real-world industrial applications.
        </p>
      </div>

      {/* Algorithm Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {Object.entries(algorithmsData).map(([key, data]) => {
          const isSelected = selectedAlgo === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedAlgo(key)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-2 border ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-cyan-300' : 'bg-slate-600'}`} />
              {data.name.split(' ')[0]}
            </button>
          );
        })}
      </div>

      {/* Main Content Article */}
      <div className="space-y-6">
        {/* Title and Subtitle Card */}
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${current.badgeColor}`}>
              {current.badge}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              Mathematically Verified Implementation
            </span>
          </div>

          <h2 className="text-2xl font-extrabold text-white tracking-tight">{current.name}</h2>
          <p className="text-xs text-cyan-400 font-medium">{current.subtitle}</p>
        </div>

        {/* Intuition Section */}
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            Core Intuition & Algorithmic Strategy
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">{current.intuition}</p>
        </div>

        {/* Pseudocode Box */}
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Code2 className="w-4 h-4 text-cyan-400" />
            Formal Algorithmic Pseudocode
          </h3>
          <div className="bg-[#090d16] border border-slate-800 rounded-xl p-4 overflow-x-auto">
            <pre className="text-xs font-mono text-cyan-300 leading-relaxed">
              <code>{current.pseudocode}</code>
            </pre>
          </div>
        </div>

        {/* Mathematical Complexity Derivation */}
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            Step-by-Step Complexity Derivation
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {current.complexityDerivation.map((item: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <ChevronRight className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Advantages and Limitations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Advantages */}
          <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Key Strengths & Advantages
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {current.advantages.map((adv: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                  <span className="leading-relaxed">{adv}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Limitations */}
          <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              Limitations & Boundary Constraints
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {current.limitations.map((lim: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0 mt-1.5" />
                  <span className="leading-relaxed">{lim}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Industrial Applications */}
        <div className="bg-[#0f172a]/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Building className="w-4 h-4 text-purple-400" />
            Real-World Industry Applications
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
            {current.applications.map((app: string, i: number) => (
              <li key={i} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                {app}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
