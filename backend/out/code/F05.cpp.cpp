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
    int left = 0;
    int right = (int)filtered.length() - 1;
    bool isPalindrome = true;
    while (left < right) {
        if (filtered[left] != filtered[right]) {
            isPalindrome = false;
            break;
        }
        left++;
        right--;
    }
    if (isPalindrome) {
        cout << "YES";
    } else {
        cout << "NO";
    }
    return 0;
}