#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

struct Item {
    long long weight;
    long long value;
    double ratio;
};

int n;
long long capacity;
vector<Item> items;
long long max_val = 0;

bool compareItems(const Item& a, const Item& b) {
    return a.ratio > b.ratio;
}

void branchAndBound(int index, long long current_weight, long long current_value) {
    if (current_weight > capacity) {
        return;
    }
    
    if (current_value > max_val) {
        max_val = current_value;
    }
    
    if (index >= n) {
        return;
    }
    
    double bound = current_value;
    long long total_weight = current_weight;
    
    for (int i = index; i < n; ++i) {
        if (total_weight + items[i].weight <= capacity) {
            total_weight += items[i].weight;
            bound += items[i].value;
        } else {
            bound += (double)(capacity - total_weight) * items[i].ratio;
            break;
        }
    }
    
    if (bound <= max_val) {
        return;
    }
    
    branchAndBound(index + 1, current_weight + items[index].weight, current_value + items[index].value);
    branchAndBound(index + 1, current_weight, current_value);
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    cin >> n >> capacity;
    
    items.resize(n);
    for (int i = 0; i < n; ++i) {
        cin >> items[i].weight >> items[i].value;
        items[i].ratio = (double)items[i].value / items[i].weight;
    }
    
    sort(items.begin(), items.end(), compareItems);
    
    branchAndBound(0, 0, 0);
    
    cout << max_val << "\n";
    
    return 0;
}