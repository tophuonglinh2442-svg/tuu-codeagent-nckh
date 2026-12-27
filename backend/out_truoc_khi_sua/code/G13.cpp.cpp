#iostream
#vector
#queue
#algorithm

using namespace std;

const long long INF = 1e18;

struct Edge {
    int u;
    int v;
    long long w;
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    int m;
    cin >> n >> m;
    vector<Edge> edges(m);
    for (int i = 0; i < m; ++i) {
        cin >> edges[i].u >> edges[i].v >> edges[i].w;
    }
    int s;
    int t;
    int k;
    cin >> s >> t >> k;
    vector<vector<long long>> dp(n + 1, vector<long long>(k + 1, INF));
    dp[s][0] = 0;
    for (int j = 1; j <= k; ++j) {
        for (int i = 1; i <= n; ++i) {
            dp[i][j] = dp[i][j - 1];
        }
        for (int i = 0; i < m; ++i) {
            int u = edges[i].u;
            int v = edges[i].v;
            long long w = edges[i].w;
            if (dp[u][j - 1] != INF) {
                dp[v][j] = min(dp[v][j], dp[u][j - 1] + w);
            }
        }
    }
    long long ans = INF;
    for (int j = 0; j <= k; ++j) {
        ans = min(ans, dp[t][j]);
    }
    if (ans == INF) {
        cout << -1 << "\n";
    } else {
        cout << ans << "\n";
    }
    return 0;
}