#include <iostream>
#include <string>
#include <vector>

using namespace std;

void generate(int open, int close, int n, string current, vector<string>& result) {
    if (current.length() == 2 * n) {
        result.push_back(current);
        return;
    }
    if (open < n) {
        generate(open + 1, close, n, current + "(", result);
    }
    if (close < open) {
        generate(open, close + 1, n, current + ")", result);
    }
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) {
        return 0;
    }
    vector<string> result;
    generate(0, 0, n, "", result);
    for (const string& s : result) {
        cout << s << "\n";
    }
    return 0;
}