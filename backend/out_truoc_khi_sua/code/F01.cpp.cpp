#include <iostream>
#include <vector>
#include <unordered_map>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    int target;
    cin >> n >> target;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) {
        cin >> nums[i];
    }
    unordered_map<int, int> num_map;
    for (int i = 0; i < n; ++i) {
        int complement = target - nums[i];
        if (num_map.find(complement) != num_map.end()) {
            cout << num_map[complement] << " " << i << "\n";
            return 0;
        }
        num_map[nums[i]] = i;
    }
    return 0;
}