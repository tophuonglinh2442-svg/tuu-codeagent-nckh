#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int N, M, S;
vector<vector<int>> adj;
vector<bool> visited;

void dfs(int u) {
    visited[u] = true;
    cout << u << " ";
    for (int v : adj[u]) {
        if (!visited[v]) {
            dfs(v);
        }
    }
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    if (!(cin >> N >> M)) return 0;
    
    adj.resize(N + 1);
    visited.assign(N + 1, false);
    
    for (int i = 0; i < M; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    
    cin >> S;
    
    for (int i = 1; i <= N; ++i) {
        sort(adj[i].begin(), adj[i].end());
    }
    
    dfs(S);
    
    return 0;
}