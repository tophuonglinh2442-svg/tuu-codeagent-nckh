#include <iostream>
#include <vector>
#include <queue>
#include <algorithm>

using namespace std;

const int INF = 1e9;

struct Edge {
    int to;
    int weight;
};

struct Node {
    int id;
    int dist;
    bool operator>(const Node& other) const {
        return dist > other.dist;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n, m;
    cin >> n >> m;
    
    vector<vector<Edge>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }
    
    int s;
    cin >> s;
    
    vector<int> dist(n + 1, INF);
    priority_queue<Node, vector<Node>, greater<Node>> pq;
    
    dist[s] = 0;
    pq.push({s, 0});
    
    while (!pq.empty()) {
        Node current = pq.top();
        pq.pop();
        
        int u = current.id;
        int d = current.dist;
        
        if (d > dist[u]) {
            continue;
        }
        
        for (const Edge& edge : adj[u]) {
            int v = edge.to;
            int weight = edge.weight;
            
            if (dist[u] + weight < dist[v]) {
                dist[v] = dist[u] + weight;
                pq.push({v, dist[v]});
            }
        }
    }
    
    int max_dist = 0;
    for (int i = 1; i <= n; ++i) {
        if (dist[i] == INF) {
            cout << -1 << "\n";
            return 0;
        }
        max_dist = max(max_dist, dist[i]);
    }
    
    cout << max_dist << "\n";
    return 0;
}