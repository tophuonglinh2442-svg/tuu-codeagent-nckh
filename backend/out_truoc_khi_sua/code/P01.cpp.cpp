#include <iostream>

using namespace std;

int main() {
    int n;
    cin >> n;
    long long sum = 0;
    int max_val;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        sum += x;
        if (i == 0 || x > max_val) {
            max_val = x;
        }
    }
    cout << sum << " " << max_val << endl;
    return 0;
}