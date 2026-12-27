#iostream>
#vector>
#queue>
#string>
#algorithm>

using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
private:
    int diameter;

    int height(TreeNode* node) {
        if (node == nullptr) {
            return 0;
        }
        int leftHeight = height(node->left);
        int rightHeight = height(node->right);
        diameter = max(diameter, leftHeight + rightHeight);
        return 1 + max(leftHeight, rightHeight);
    }

public:
    int diameterOfBinaryTree(TreeNode* root) {
        diameter = 0;
        height(root);
        return diameter;
    }
};

TreeNode* buildTree(int k, const vector<string>& parts) {
    if (k == 0 || parts[0] == "null") {
        return nullptr;
    }
    TreeNode* root = new TreeNode(stoi(parts[0]));
    queue<TreeNode*> q;
    q.push(root);
    int i = 1;
    while (!q.empty() && i < k) {
        TreeNode* curr = q.front();
        q.pop();
        if (parts[i] != "null") {
            curr->left = new TreeNode(stoi(parts[i]));
            q.push(curr->left);
        }
        i++;
        if (i < k && parts[i] != "null") {
            curr->right = new TreeNode(stoi(parts[i]));
            q.push(curr->right);
        }
        i++;
    }
    return root;
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int k;
    if (!(cin >> k)) return 0;
    vector<string> parts(k);
    for (int i = 0; i < k; ++i) {
        cin >> parts[i];
    }
    TreeNode* root = buildTree(k, parts);
    Solution solution;
    int result = solution.diameterOfBinaryTree(root);
    cout << result << "\n";
    return 0;
}