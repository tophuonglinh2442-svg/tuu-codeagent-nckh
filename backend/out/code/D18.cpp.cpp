#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n;
    cin >> n;
    
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }
    
    long long max_current = a[0];
    long long max_global = a[0];
    
    for (int i = 1; i < n; ++i) {
        max_current = max(a[i], max_current + a[i]);
        max_global = max(max_global, max_current);
    }
    
    cout << max_global << "\n";
    
    return 0;
}