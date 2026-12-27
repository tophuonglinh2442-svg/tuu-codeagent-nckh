#iostream#
#string#
#cctype#

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    string s;
    getline(cin, s);
    string filtered = "";
    for (char c : s) {
        if (isalnum(c)) {
            filtered += tolower(c);
        }
    }
    string reversed_str = filtered;
    int n = filtered.length();
    bool is_palindrome = true;
    for (int i = 0; i < n / 2; ++i) {
        if (filtered[i] != filtered[n - 1 - i]) {
            is_palindrome = false;
            break;
        }
    }
    if (is_palindrome) {
        cout << "YES";
    } else {
        cout << "NO";
    }
    return 0;
}