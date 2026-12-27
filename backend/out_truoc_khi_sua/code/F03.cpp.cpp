#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }
    int insertPos = 0;
    for (int i = 0; i < n; ++i) {
        if (a[i] != 0) {
            a[insertPos] = a[i];
            insertPos++;
        }
    }
    while (insertPos < n) {
        a[insertPos] = 0;
        insertPos++;
    }
    for (int i = 0; i < n; ++i) {
        cout << a[i];
        if (i < n - 1) {
            cout << " ";
        }
    }
    cout << "\n";
    return 0;
}