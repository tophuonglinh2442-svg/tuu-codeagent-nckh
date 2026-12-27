#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int n, m;
vector<vector<int>> adj;
vector<int> tin;
vector<int> low;
int timer;
vector<pair<int, int>> bridges;

void dfs(int v, int p = -1) {
    tin[v] = low[v] = ++timer;
    for (int to : adj[v]) {
        if (to == p) continue;
        if (tin[to]) {
            low[v] = min(low[v], tin[to]);
        } else {
            dfs(to, v);
            low[v] = min(low[v], low[to]);
            if (low[to] > tin[v]) {
                int u = min(v, to);
                int w = max(v, to);
                bridges.push_back({u, w});
            }
        }
    }
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    if (!(cin >> n >> m)) return 0;
    
    adj.resize(n + 1);
    tin.assign(n + 1, 0);
    low.assign(n + 1, 0);
    timer = 0;
    
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    
    for (int i = 1; i <= n; ++i) {
        if (!tin[i]) {
            dfs(i);
        }
    }
    
    sort(bridges.begin(), bridges.end());
    
    cout << bridges.size() << "\n";
    for (auto bridge : bridges) {
        cout << bridge.first << " " << bridge.second << "\n";
    }
    
    return 0;
}