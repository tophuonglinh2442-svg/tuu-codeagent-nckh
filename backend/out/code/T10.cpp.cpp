#include <iostream>
#include <vector>
#include <queue>
#include <string>
#include <algorithm>
#include <climits>

using namespace std;

struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

int maxSum;

int maxPathDown(TreeNode* node) {
    if (node == nullptr) {
        return 0;
    }
    int left = max(0, maxPathDown(node->left));
    int right = max(0, maxPathDown(node->right));
    int currentPath = node->val + left + right;
    maxSum = max(maxSum, currentPath);
    return node->val + max(left, right);
}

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

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int k;
    if (!(cin >> k)) return 0;
    vector<string> nodes(k);
    for (int i = 0; i < k; ++i) {
        cin >> nodes[i];
    }
    TreeNode* root = buildTree(nodes);
    maxSum = INT_MIN;
    maxPathDown(root);
    cout << maxSum << "\n";
    return 0;
}