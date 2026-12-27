#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n;
    long long c;
    if (!(cin >> n >> c)) return 0;
    
    vector<long long> w(n);
    vector<int> v(n);
    int sum_v = 0;
    
    for (int i = 0; i < n; ++i) {
        cin >> w[i] >> v[i];
        sum_v += v[i];
    }
    
    const long long INF = 1e18;
    vector<long long> dp(sum_v + 1, INF);
    dp[0] = 0;
    
    for (int i = 0; i < n; ++i) {
        for (int j = sum_v; j >= v[i]; --j) {
            if (dp[j - v[i]] != INF) {
                dp[j] = min(dp[j], dp[j - v[i]] + w[i]);
            }
        }
    }
    
    int max_v = 0;
    for (int j = 0; j <= sum_v; ++j) {
        if (dp[j] <= c) {
            max_v = j;
        }
    }
    
    cout << max_v << "\n";
    
    return 0;
}