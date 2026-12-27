#include <iostream>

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
    std::cin >> n;
    if (isPowerOfTwo(n)) {
        std::cout << "YES";
    } else {
        std::cout << "NO";
    }
    return 0;
}