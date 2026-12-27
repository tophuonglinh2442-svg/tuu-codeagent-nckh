#include <iostream>
#include <vector>
#include <queue>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n, m;
    if (!(cin >> n >> m)) return 0;
    
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    
    int a, b;
    cin >> a >> b;
    
    vector<int> dist(n + 1, -1);
    queue<int> q;
    
    dist[a] = 0;
    q.push(a);
    
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        
        if (u == b) {
            break;
        }
        
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    
    cout << dist[b] << "\n";
    
    return 0;
}