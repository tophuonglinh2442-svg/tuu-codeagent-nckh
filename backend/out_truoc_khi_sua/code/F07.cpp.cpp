#include <iostream>

using namespace std;

int fibonacci(int n) {
    if (n <= 1) {
        return n;
    }
    int a = fibonacci(n - 1);
    int b = fibonacci(n - 2);
    return a + b;
}

int main() {
    int n;
    cin >> n;
    int result = fibonacci(n);
    cout << result << endl;
    return 0;
}