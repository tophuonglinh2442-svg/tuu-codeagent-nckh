#include <iostream>
#include <vector>
#include <unordered_map>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n;
    long long target;
    if (!(cin >> n >> target)) return 0;
    
    vector<long long> nums(n);
    for (int i = 0; i < n; ++i) {
        cin >> nums[i];
    }
    
    unordered_map<long long, int> num_map;
    for (int i = 0; i < n; ++i) {
        long long complement = target - nums[i];
        if (num_map.find(complement) != num_map.end()) {
            cout << num_map[complement] << " " << i << "\n";
            return 0;
        }
        num_map[nums[i]] = i;
    }
    
    return 0;
}