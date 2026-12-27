#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

const long long INF = 1e18;

struct Edge {
    int u, v;
    long long w;
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n, m;
    if (!(cin >> n >> m)) return 0;
    
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i) {
        cin >> edges[i].u >> edges[i].v >> edges[i].w;
    }
    
    int s, t, k;
    cin >> s >> t >> k;
    
    vector<vector<long long>> dp(n + 1, vector<long long>(k + 1, INF));
    dp[s][0] = 0;
    
    for (int step = 1; step <= k; ++step) {
        for (int i = 1; i <= n; ++i) {
            dp[i][step] = dp[i][step - 1];
        }
        for (const auto& edge : edges) {
            int u = edge.u;
            int v = edge.v;
            long long w = edge.w;
            if (dp[u][step - 1] != INF) {
                if (dp[u][step - 1] + w < dp[v][step]) {
                    dp[v][step] = dp[u][step - 1] + w;
                }
            }
        }
    }
    
    long long ans = INF;
    for (int step = 0; step <= k; ++step) {
        ans = min(ans, dp[t][step]);
    }
    
    if (ans == INF) {
        cout << -1 << "\n";
    } else {
        cout << ans << "\n";
    }
    
    return 0;
}