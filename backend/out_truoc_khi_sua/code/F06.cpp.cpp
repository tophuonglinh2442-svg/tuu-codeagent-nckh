#iostream>
#vector>
#string>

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
    
    vector<int> count(26, 0);
    
    for (size_t i = 0; i < s.length(); i++) {
        count[s[i] - 'a']++;
        count[t[i] - 'a']--;
    }
    
    for (int i = 0; i < 26; i++) {
        if (count[i] != 0) {
            cout << "NO\n";
            return 0;
        }
    }
    
    cout << "YES\n";
    
    return 0;
}