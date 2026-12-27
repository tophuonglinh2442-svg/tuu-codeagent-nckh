#iostream
#vector
#algorithm

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }
    vector<int> dp(n, 1);
    vector<int> trace(n, -1);
    int max_len = 1;
    int last_idx = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j) {
            if (a[i] > a[j]) {
                if (dp[i] < dp[j] + 1) {
                    dp[i] = dp[j] + 1;
                    trace[i] = j;
                }
            }
        }
        if (dp[i] > max_len) {
            max_len = dp[i];
            last_idx = i;
        }
    }
    vector<int> result;
    int curr = last_idx;
    while (curr != -1) {
        result.push_back(a[curr]);
        curr = trace[curr];
    }
    reverse(result.begin(), result.end());
    cout << max_len << "\n";
    for (int i = 0; i < (int)result.size(); ++i) {
        cout << result[i] << (i == (int)result.size() - 1 ? "" : " ");
    }
    cout << "\n";
    return 0;
}