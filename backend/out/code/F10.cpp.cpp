#include <iostream>
#include <vector>
#include <string>

using namespace std;

void backtrack(string current, int open, int n, vector<string>& result) {
    if (current.length() == 2 * n) {
        result.push_back(current);
        return;
    }
    if (open < n) {
        backtrack(current + "(", open + 1, n, result);
    }
    if (current.length() - open < open) {
        backtrack(current + ")", open, n, result);
    }
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<string> result;
    backtrack("", 0, n, result);
    for (size_t i = 0; i < result.size(); ++i) {
        cout << result[i] << "\n";
    }
    return 0;
}