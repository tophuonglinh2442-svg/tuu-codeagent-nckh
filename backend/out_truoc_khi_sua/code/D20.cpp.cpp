#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    int s;
    if (!(cin >> n >> s)) return 0;
    vector<int> coins(n);
    for (int i = 0; i < n; ++i) {
        cin >> coins[i];
    }
    vector<int> dp(s + 1, s + 1);
    dp[0] = 0;
    for (int i = 1; i <= s; ++i) {
        for (int j = 0; j < n; ++j) {
            if (i >= coins[j]) {
                dp[i] = min(dp[i], dp[i - coins[j]] + 1);
            }
        }
    }
    if (dp[s] > s) {
        cout << -1 << "\n";
    } else {
        cout << dp[s] << "\n";
    }
    return 0;
}