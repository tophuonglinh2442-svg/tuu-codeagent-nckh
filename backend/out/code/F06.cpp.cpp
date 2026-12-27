#include <iostream>
#include <string>
#include <vector>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    string s;
    string t;
    
    if (!(cin >> s >> t)) {
        return 0;
    }
    
    if (s.length() != t.length()) {
        cout << "NO\n";
        return 0;
    }
    
    vector<int> count(256, 0);
    
    for (size_t i = 0; i < s.length(); ++i) {
        count[(unsigned char)s[i]]++;
        count[(unsigned char)t[i]]--;
    }
    
    bool is_anagram = true;
    
    for (int i = 0; i < 256; ++i) {
        if (count[i] != 0) {
            is_anagram = false;
            break;
        }
    }
    
    if (is_anagram) {
        cout << "YES\n";
    } else {
        cout << "NO\n";
    }
    
    return 0;
}