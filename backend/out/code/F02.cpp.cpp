#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n;
    if (!(cin >> n)) return 0;
    
    vector<int> prices(n);
    for (int i = 0; i < n; ++i) {
        cin >> prices[i];
    }
    
    if (n <= 1) {
        cout << 0 << "\n";
        return 0;
    }
    
    int min_price = prices[0];
    int max_profit = 0;
    
    for (int i = 1; i < n; ++i) {
        int current_profit = prices[i] - min_price;
        max_profit = max(max_profit, current_profit);
        min_price = min(min_price, prices[i]);
    }
    
    cout << max_profit << "\n";
    
    return 0;
}