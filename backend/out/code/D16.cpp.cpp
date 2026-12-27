#include <iostream>

using namespace std;

long long calculateFibonacci(int n) {
    if (n == 0) {
        return 0;
    }
    if (n == 1) {
        return 1;
    }
    long long prev2 = 0;
    long long prev1 = 1;
    long long current = 0;
    for (int i = 2; i <= n; ++i) {
        current = prev1 + prev2;
        prev2 = prev1;
        prev1 = current;
    }
    return current;
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (cin >> n) {
        long long result = calculateFibonacci(n);
        cout << result << "\n";
    }
    return 0;
}