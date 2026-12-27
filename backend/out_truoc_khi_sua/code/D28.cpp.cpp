#iostream>
#vector>
#string>
#algorithm>

using namespace std;

struct Operation {
    string type;
    char c1;
    char c2;
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    string A, B;
    if (!(cin >> A >> B)) return 0;
    
    int n = A.length();
    int m = B.length();
    
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    
    for (int i = 0; i <= n; ++i) {
        dp[i][0] = i;
    }
    
    for (int j = 0; j <= m; ++j) {
        dp[0][j] = j;
    }
    
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            if (A[i - 1] == B[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                int ins = dp[i][j - 1];
                int del = dp[i - 1][j];
                int rep = dp[i - 1][j - 1];
                dp[i][j] = 1 + min({ins, del, rep});
            }
        }
    }
    
    cout << dp[n][m] << "\n";
    
    int i = n;
    int j = m;
    vector<string> ops;
    
    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && A[i - 1] == B[j - 1]) {
            i--;
            j--;
        } else if (i > 0 && j > 0 && dp[i][j] == dp[i - 1][j - 1] + 1) {
            string op = "REPLACE " + string(1, A[i - 1]) + " " + string(1, B[j - 1]);
            ops.push_back(op);
            i--;
            j--;
        } else if (i > 0 && dp[i][j] == dp[i - 1][j] + 1) {
            string op = "DELETE " + string(1, A[i - 1]);
            ops.push_back(op);
            i--;
        } else if (j > 0 && dp[i][j] == dp[i][j - 1] + 1) {
            string op = "INSERT " + string(1, B[j - 1]);
            ops.push_back(op);
            j--;
        }
    }
    
    for (int k = ops.size() - 1; k >= 0; --k) {
        cout << ops[k] << "\n";
    }
    
    return 0;
}