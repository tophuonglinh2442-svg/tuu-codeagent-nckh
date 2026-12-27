#iostream#
#string#
#vector#
#sstream#
#queue#

using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Codec {
public:
    string serialize(TreeNode* root) {
        if (!root) return "null";
        string res = "";
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* node = q.front();
            q.pop();
            if (!node) {
                res += "null ";
            } else {
                res += to_string(node->val) + " ";
                q.push(node->left);
                q.push(node->right);
            }
        }
        return res;
    }

    TreeNode* deserialize(string data) {
        if (data == "null") return nullptr;
        stringstream ss(data);
        string val;
        ss >> val;
        TreeNode* root = new TreeNode(stoi(val));
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* node = q.front();
            q.pop();
            if (!(ss >> val)) break;
            if (val != "null") {
                node->left = new TreeNode(stoi(val));
                q.push(node->left);
            }
            if (!(ss >> val)) break;
            if (val != "null") {
                node->right = new TreeNode(stoi(val));
                q.push(node->right);
            }
        }
        return root;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int k;
    if (!(cin >> k)) return 0;
    vector<string> tokens(k);
    for (int i = 0; i < k; ++i) {
        cin >> tokens[i];
    }
    string data = "";
    for (int i = 0; i < k; ++i) {
        data += tokens[i] + (i == k - 1 ? "" : " ");
    }
    Codec ser, des;
    TreeNode* root = des.deserialize(data);
    string serialized = ser.serialize(root);
    stringstream ss(serialized);
    vector<string> out;
    string s;
    while (ss >> s) {
        out.push_back(s);
    }
    while (!out.empty() && out.back() == "null") {
        out.pop_back();
    }
    for (size_t i = 0; i < out.size(); ++i) {
        cout << out[i] << (i == out.size() - 1 ? "" : " ");
    }
    cout << "\n";
    return 0;
}