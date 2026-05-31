"""
Generate OR-Tools report plots/maps for presentation.
Outputs to google_or_tools/report_outputs/
"""
from __future__ import annotations

import json
import random
import time
from pathlib import Path

import folium
import matplotlib.pyplot as plt
import networkx as nx
import numpy as np
import osmnx as ox
from ortools.constraint_solver import pywrapcp, routing_enums_pb2

ROOT = Path(__file__).resolve().parent
REPO_ROOT = ROOT.parent
GRAPH_PATH = REPO_ROOT / "data" / "udupi.graphml"
OUT_DIR = ROOT / "report_outputs"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Reproducible demo
random.seed(42)
np.random.seed(42)


def load_graph():
    G = ox.load_graphml(GRAPH_PATH)
    if "travel_time" not in next(iter(G.edges(data=True)))[2]:
        G = ox.speed.add_edge_speeds(G)
        G = ox.speed.add_edge_travel_times(G)
    return G


def node_coord(G, n):
    return G.nodes[n]["y"], G.nodes[n]["x"]


def route_distance_m(G, nodes: list) -> float:
    total = 0.0
    for i in range(len(nodes) - 1):
        try:
            path = nx.shortest_path(G, nodes[i], nodes[i + 1], weight="length")
            total += sum(G[path[j]][path[j + 1]][0]["length"] for j in range(len(path) - 1))
        except nx.NetworkXNoPath:
            total += 99999.0
    return total


def build_time_matrix(G, points: list) -> list[list[int]]:
    lengths = {p: nx.shortest_path_length(G, source=p, weight="travel_time") for p in points}
    n = len(points)
    matrix = []
    for i in range(n):
        row = []
        li = lengths[points[i]]
        for j in range(n):
            row.append(int(li.get(points[j], 999999)))
        matrix.append(row)
    return matrix


def solve_vrptw(G, driver_nodes: list, delivery_nodes: list, time_limit_s: int = 30):
    num_drivers = len(driver_nodes)
    all_points = driver_nodes + delivery_nodes
    time_matrix = build_time_matrix(G, all_points)

    data = {
        "time_matrix": time_matrix,
        "num_vehicles": num_drivers,
        "starts": list(range(num_drivers)),
        "ends": list(range(num_drivers)),
        "time_windows": [(0, 36000)] * num_drivers
        + [(random.randint(0, 18000), random.randint(20000, 28000)) for _ in delivery_nodes],
    }

    manager = pywrapcp.RoutingIndexManager(
        len(time_matrix), data["num_vehicles"], data["starts"], data["ends"]
    )
    routing = pywrapcp.RoutingModel(manager)

    def time_callback(from_index, to_index):
        f = manager.IndexToNode(from_index)
        t = manager.IndexToNode(to_index)
        return data["time_matrix"][f][t]

    transit_idx = routing.RegisterTransitCallback(time_callback)
    routing.SetArcCostEvaluatorOfAllVehicles(transit_idx)

    routing.AddDimension(transit_idx, 3600, 36000, False, "Time")
    time_dim = routing.GetDimensionOrDie("Time")
    for loc_idx, tw in enumerate(data["time_windows"]):
        idx = manager.NodeToIndex(loc_idx)
        time_dim.CumulVar(idx).SetRange(tw[0], tw[1])

    params = pywrapcp.DefaultRoutingSearchParameters()
    params.first_solution_strategy = (
        routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
    )
    params.local_search_metaheuristic = (
        routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
    )
    params.time_limit.seconds = time_limit_s

    t0 = time.perf_counter()
    solution = routing.SolveWithParameters(params)
    elapsed = time.perf_counter() - t0

    routes_by_vehicle = {}
    if solution:
        index_to_osm = {i: all_points[i] for i in range(len(all_points))}
        for vid in range(num_drivers):
            index = routing.Start(vid)
            route = []
            while not routing.IsEnd(index):
                node_i = manager.IndexToNode(index)
                route.append(index_to_osm[node_i])
                index = solution.Value(routing.NextVar(index))
            routes_by_vehicle[vid] = route

    return solution is not None, routes_by_vehicle, elapsed


def save_folium_map(G, routes_by_vehicle: dict, path: Path, title: str):
    nodes_gdf, _ = ox.graph_to_gdfs(G)
    center_lat, center_lon = nodes_gdf.unary_union.centroid.coords[0]
    m = folium.Map(location=[center_lat, center_lon], zoom_start=13, tiles="OpenStreetMap")
    colors = ["#e6194b", "#3cb44b", "#4363d8", "#f58231", "#911eb4", "#42d4f4"]

    for vid, route_nodes in routes_by_vehicle.items():
        if len(route_nodes) < 2:
            continue
        latlons = [node_coord(G, n) for n in route_nodes]
        folium.PolyLine(
            latlons,
            color=colors[vid % len(colors)],
            weight=5,
            opacity=0.85,
            tooltip=f"Vehicle {vid + 1}",
        ).add_to(m)
        folium.Marker(
            latlons[0],
            popup=f"Start V{vid + 1}",
            icon=folium.Icon(color="green", icon="play"),
        ).add_to(m)

    folium.map.Marker(
        [center_lat, center_lon],
        icon=folium.DivIcon(
            icon_size=(200, 40),
            icon_anchor=(0, 0),
            html=f'<motionless style="font-size:14px;font-weight:bold;">{title}</motionless>',
        ),
    ).add_to(m)

    m.save(str(path))


def naive_routes(driver_nodes: list, delivery_nodes: list) -> dict:
    """Round-robin assignment + visit order as given (baseline)."""
    routes = {i: [driver_nodes[i]] for i in range(len(driver_nodes))}
    for j, d_node in enumerate(delivery_nodes):
        vid = j % len(driver_nodes)
        routes[vid].append(d_node)
    return routes


def plot_distance_comparison(distances: dict, path: Path):
    labels = list(distances.keys())
    values = [distances[k] / 1000 for k in labels]  # km
    colors = ["#94a3b8", "#2563eb"]
    fig, ax = plt.subplots(figsize=(8, 5))
    bars = ax.bar(labels, values, color=colors[: len(labels)])
    ax.set_ylabel("Total route distance (km)")
    ax.set_title("OR-Tools: Distance comparison (baseline vs optimized)")
    for bar, v in zip(bars, values):
        ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.05, f"{v:.2f}", ha="center", fontsize=11)
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    fig.savefig(path, dpi=150, bbox_inches="tight")
    plt.close(fig)


def plot_compute_time_chart(results: list[dict], path: Path):
    deliveries = [r["deliveries"] for r in results]
    times = [r["seconds"] for r in results]
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.plot(deliveries, times, marker="o", linewidth=2, color="#7c3aed")
    ax.fill_between(deliveries, times, alpha=0.15, color="#7c3aed")
    ax.set_xlabel("Number of deliveries")
    ax.set_ylabel("Solver time (seconds)")
    ax.set_title("OR-Tools VRPTW: Compute time vs problem size")
    ax.grid(True, alpha=0.3)
    plt.tight_layout()
    fig.savefig(path, dpi=150, bbox_inches="tight")
    plt.close(fig)


def main():
    print("Loading graph:", GRAPH_PATH)
    G = load_graph()
    all_nodes = list(G.nodes)

    # --- Demo instance ---
    num_drivers = 3
    num_deliveries = 12
    driver_nodes = random.sample(all_nodes, num_drivers)
    delivery_nodes = random.sample(all_nodes, num_deliveries)

    print("Solving VRPTW...")
    ok, opt_routes, solve_time = solve_vrptw(G, driver_nodes, delivery_nodes, time_limit_s=30)
    if not ok:
        print("WARNING: No OR-Tools solution; using partial routes for maps only.")
        opt_routes = naive_routes(driver_nodes, delivery_nodes)

    base_routes = naive_routes(driver_nodes, delivery_nodes)

    dist_baseline = sum(route_distance_m(G, r) for r in base_routes.values())
    dist_optimized = sum(route_distance_m(G, r) for r in opt_routes.values())

    plot_distance_comparison(
        {"Baseline (round-robin)": dist_baseline, "OR-Tools optimized": dist_optimized},
        OUT_DIR / "distance_comparison.png",
    )

    # Compute time for multiple sizes
    timing_results = []
    for n_del in [6, 8, 10, 12, 15]:
        d_nodes = random.sample(all_nodes, n_del)
        _, _, elapsed = solve_vrptw(G, driver_nodes, d_nodes, time_limit_s=20)
        timing_results.append({"deliveries": n_del, "seconds": round(elapsed, 2)})
    plot_compute_time_chart(timing_results, OUT_DIR / "compute_time_chart.png")

    # Before / after maps
    save_folium_map(
        G,
        base_routes,
        OUT_DIR / "route_map_before_baseline.html",
        "Before: baseline routing",
    )
    save_folium_map(
        G,
        opt_routes,
        OUT_DIR / "route_map_after_optimized.html",
        "After: OR-Tools optimized",
    )

    summary = {
        "graph": str(GRAPH_PATH),
        "drivers": num_drivers,
        "deliveries": num_deliveries,
        "distance_km": {
            "baseline": round(dist_baseline / 1000, 2),
            "optimized": round(dist_optimized / 1000, 2),
            "improvement_pct": round((1 - dist_optimized / dist_baseline) * 100, 1)
            if dist_baseline > 0
            else 0,
        },
        "solve_time_seconds_demo": round(solve_time, 2),
        "timing_sweep": timing_results,
        "outputs": {
            "distance_comparison": str(OUT_DIR / "distance_comparison.png"),
            "compute_time_chart": str(OUT_DIR / "compute_time_chart.png"),
            "route_map_before": str(OUT_DIR / "route_map_before_baseline.html"),
            "route_map_after": str(OUT_DIR / "route_map_after_optimized.html"),
        },
        "existing_repo_maps": [
            str(ROOT / "initial_route_map.html"),
            str(ROOT / "updated_route_map.html"),
            str(ROOT / "multi_vehicle_VRPTW" / "udupi_routes.html"),
            str(ROOT / "multi_vehicle_VRPTW" / "output"),
        ],
    }
    (OUT_DIR / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print("\n=== OR-Tools report outputs ===")
    for k, v in summary["outputs"].items():
        print(f"  {k}: {v}")
    print(f"  summary: {OUT_DIR / 'summary.json'}")
    print(f"  Distance improvement: {summary['distance_km']['improvement_pct']}%")


if __name__ == "__main__":
    main()
