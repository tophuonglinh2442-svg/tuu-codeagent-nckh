#include <iostream>
#include <vector>
#include <queue>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n, m;
    cin >> n >> m;
    
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    
    int a, b;
    cin >> a >> b;
    
    vector<bool> visited(n + 1, false);
    queue<int> q;
    
    q.push(a);
    visited[a] = true;
    
    bool found = false;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        
        if (u == b) {
            found = true;
            break;
        }
        
        for (int v : adj[u]) {
            if (!visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
    
    if (found) {
        cout << "YES\n";
    } else {
        cout << "NO\n";
    }
    
    return 0;
}