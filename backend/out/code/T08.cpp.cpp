#include <iostream>
#include <vector>
#include <queue>
#include <string>

using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* buildTree(const vector<string>& nodes) {
    if (nodes.empty() || nodes[0] == "null") {
        return nullptr;
    }
    TreeNode* root = new TreeNode(stoi(nodes[0]));
    queue<TreeNode*> q;
    q.push(root);
    int i = 1;
    while (!q.empty() && i < nodes.size()) {
        TreeNode* curr = q.front();
        q.pop();
        if (i < nodes.size() && nodes[i] != "null") {
            curr->left = new TreeNode(stoi(nodes[i]));
            q.push(curr->left);
        }
        i++;
        if (i < nodes.size() && nodes[i] != "null") {
            curr->right = new TreeNode(stoi(nodes[i]));
            q.push(curr->right);
        }
        i++;
    }
    return root;
}

TreeNode* findNode(TreeNode* root, int val) {
    if (!root) {
        return nullptr;
    }
    if (root->val == val) {
        return root;
    }
    TreeNode* leftResult = findNode(root->left, val);
    if (leftResult) {
        return leftResult;
    }
    return findNode(root->right, val);
}

TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) {
        return root;
    }
    TreeNode* left = lowestCommonAncestor(root->left, p, q);
    TreeNode* right = lowestCommonAncestor(root->right, p, q);
    if (left && right) {
        return root;
    }
    if (left) {
        return left;
    }
    return right;
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int k;
    if (!(cin >> k)) return 0;
    vector<string> nodes(k);
    for (int i = 0; i < k; ++i) {
        cin >> nodes[i];
    }
    int valP, valQ;
    cin >> valP >> valQ;
    TreeNode* root = buildTree(nodes);
    TreeNode* p = findNode(root, valP);
    TreeNode* q = findNode(root, valQ);
    TreeNode* lca = lowestCommonAncestor(root, p, q);
    if (lca) {
        cout << lca->val << "\n";
    }
    return 0;
}