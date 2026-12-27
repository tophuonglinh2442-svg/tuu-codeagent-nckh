#include <iostream>

using namespace std;

bool isPowerOfTwo(long long n) {
    if (n == 1) {
        return true;
    }
    if (n <= 0 || n % 2 != 0) {
        return false;
    }
    return isPowerOfTwo(n / 2);
}

int main() {
    long long n;
    cin >> n;
    if (isPowerOfTwo(n)) {
        cout << "YES";
    } else {
        cout << "NO";
    }
    return 0;
}