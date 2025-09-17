import osmnx as ox
import networkx as nx
import json
from flask import Flask, request, jsonify
from flask_cors import CORS

# Initialize the Flask app
app = Flask(__name__)
CORS(app) # Enable Cross-Origin Resource Sharing

def get_route_details(G, route_nodes):
    """Helper function to get coordinates and stats for a calculated route."""
    route_coords = []
    for node in route_nodes:
        point = G.nodes[node]
        route_coords.append([point['y'], point['x']]) # lat, lon

    # Get route stats using osmnx
    route_gdf = ox.routing.route_to_gdf(G, route_nodes)
    distance_km = route_gdf['length'].sum() / 1000
    
    # Estimate duration (assuming average speed of 40 km/h)
    duration_min = (distance_km / 40) * 60

    return {
        "coordinates": route_coords,
        "distance": f"{distance_km:.1f} km",
        "duration": f"{duration_min:.0f} min"
    }

@app.route("/api/find-routes", methods=["POST"])
def find_routes():
    try:
        data = request.get_json()
        from_location = data.get("from_location")
        to_location = data.get("to_location")

        if not from_location or not to_location:
            return jsonify({"error": "From and To locations are required."}), 400

        # 1. Geocode locations
        source_point = ox.geocode(from_location)
        target_point = ox.geocode(to_location)

        # 2. Get graph for the area
        mid_point = ((source_point[0] + target_point[0]) / 2, (source_point[1] + target_point[1]) / 2)
        G = ox.graph_from_point(mid_point, dist=3000, network_type="drive", simplify=True)

        # 3. Add THREE different weights for our routes
        for u, v, k, data in G.edges(keys=True, data=True):
            length = data.get("length", 1)
            risk = 0.1 * length if "residential" in str(data.get("highway")) else 0.5 * length
            
            # Safest: 10% distance, 90% risk
            data["weight_safest"] = (0.1 * length) + (0.9 * risk)
            # Balanced: 50% distance, 50% risk
            data["weight_balanced"] = (0.5 * length) + (0.5 * risk)
            # Fastest: 90% distance, 10% risk
            data["weight_fastest"] = (0.9 * length) + (0.1 * risk)

        # 4. Find nearest nodes
        orig_node = ox.distance.nearest_nodes(G, source_point[1], source_point[0])
        dest_node = ox.distance.nearest_nodes(G, target_point[1], target_point[0])

        # 5. Compute the three routes
        route_safest = nx.shortest_path(G, orig_node, dest_node, weight="weight_safest")
        route_balanced = nx.shortest_path(G, orig_node, dest_node, weight="weight_balanced")
        route_fastest = nx.shortest_path(G, orig_node, dest_node, weight="weight_fastest")

        # 6. Format the response JSON
        response = {
            "safest": { "name": "Safest", **get_route_details(G, route_safest), "safetyScore": 95, "features": ["Maximum CCTV", "Police Patrols"] },
            "balanced": { "name": "Balanced", **get_route_details(G, route_balanced), "safetyScore": 85, "features": ["Good Lighting", "Regular Security"] },
            "fastest": { "name": "Fastest", **get_route_details(G, route_fastest), "safetyScore": 75, "features": ["Well-lit", "Moderate Traffic"] },
        }
        
        return jsonify(response)

    except Exception as e:
        print(f"An error occurred: {e}")
        return jsonify({"error": "Could not calculate routes. Check if locations are valid."}), 500


if __name__ == "__main__":
    # The API will run on port 5001
    app.run(host="0.0.0.0", port=5001, debug=True)