#include <iostream>
#include <vector>
#include <queue>

using namespace std;

const int INF = 1e9;

struct Edge {
    int to;
    int weight;
    bool operator>(const Edge& other) const {
        return weight > other.weight;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    int m;
    cin >> n >> m;
    vector<vector<Edge>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u;
        int v;
        int w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    int s;
    cin >> s;
    priority_queue<Edge, vector<Edge>, greater<Edge>> pq;
    vector<bool> visited(n + 1, false);
    int totalWeight = 0;
    int edgesCount = 0;
    pq.push({s, 0});
    while (!pq.empty()) {
        Edge current = pq.top();
        pq.pop();
        int u = current.to;
        int w = current.weight;
        if (visited[u]) {
            continue;
        }
        visited[u] = true;
        totalWeight += w;
        edgesCount++;
        if (edgesCount == n) {
            break;
        }
        for (const Edge& neighbor : adj[u]) {
            if (!visited[neighbor.to]) {
                pq.push(neighbor);
            }
        }
    }
    cout << totalWeight << "\n";
    return 0;
}