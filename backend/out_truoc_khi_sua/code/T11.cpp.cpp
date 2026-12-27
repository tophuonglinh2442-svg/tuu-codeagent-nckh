#include <iostream>
#include <string>
#include <vector>
#include <sstream>
#include <queue>

using namespace std;

struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Codec {
public:
    string serialize(TreeNode* root) {
        if (!root) return "#";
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
        if (data.rfind("#", 0) == 0) return nullptr;
        stringstream ss(data);
        string val;
        ss >> val;
        TreeNode* root = new TreeNode(stoi(val));
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* parent = q.front();
            q.pop();
            if (ss >> val) {
                if (val != "null") {
                    parent->left = new TreeNode(stoi(val));
                    q.push(parent->left);
                }
            }
            if (ss >> val) {
                if (val != "null") {
                    parent->right = new TreeNode(stoi(val));
                    q.push(parent->right);
                }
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
    vector<string> arr(k);
    for (int i = 0; i < k; ++i) {
        cin >> arr[i];
    }
    if (k == 0 || arr[0] == "null") {
        cout << "\n";
        return 0;
    }
    TreeNode* root = new TreeNode(stoi(arr[0]));
    queue<TreeNode*> q;
    q.push(root);
    int i = 1;
    while (!q.empty() && i < k) {
        TreeNode* curr = q.front();
        q.pop();
        if (i < k) {
            if (arr[i] != "null") {
                curr->left = new TreeNode(stoi(arr[i]));
                q.push(curr->left);
            }
            i++;
        }
        if (i < k) {
            if (arr[i] != "null") {
                curr->right = new TreeNode(stoi(arr[i]));
                q.push(curr->right);
            }
            i++;
        }
    }
    Codec ser, des;
    string serialized = ser.serialize(root);
    TreeNode* deserializedRoot = des.deserialize(serialized);
    vector<string> result;
    queue<TreeNode*> qOut;
    qOut.push(deserializedRoot);
    while (!qOut.empty()) {
        TreeNode* curr = qOut.front();
        qOut.pop();
        if (curr) {
            result.push_back(to_string(curr->val));
            qOut.push(curr->left);
            qOut.push(curr->right);
        } else {
            result.push_back("null");
        }
    }
    while (!result.empty() && result.back() == "null") {
        result.pop_back();
    }
    for (size_t j = 0; j < result.size(); ++j) {
        cout << result[j] << (j == result.size() - 1 ? "" : " ");
    }
    cout << "\n";
    return 0;
}