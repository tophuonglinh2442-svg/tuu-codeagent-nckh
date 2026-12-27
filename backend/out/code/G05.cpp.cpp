#include <iostream>
#include <vector>

using namespace std;

bool dfs(int u, int p, const vector<vector<int>>& adj, vector<bool>& visited) {
    visited[u] = true;
    for (int v : adj[u]) {
        if (v == p) {
            continue;
        }
        if (visited[v]) {
            return true;
        }
        if (dfs(v, u, adj, visited)) {
            return true;
        }
    }
    return false;
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    int m;
    if (!(cin >> n >> m)) {
        return 0;
    }
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u;
        int v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    vector<bool> visited(n + 1, false);
    bool hasCycle = false;
    for (int i = 1; i <= n; ++i) {
        if (!visited[i]) {
            if (dfs(i, -1, adj, visited)) {
                hasCycle = true;
                break;
            }
        }
    }
    if (hasCycle) {
        cout << "YES\n";
    } else {
        cout << "NO\n";
    }
    return 0;
}