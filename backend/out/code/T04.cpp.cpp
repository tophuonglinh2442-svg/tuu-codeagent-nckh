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

TreeNode* buildTree() {
    int k;
    cin >> k;
    if (k == 0) return nullptr;
    
    vector<string> nodes(k);
    for (int i = 0; i < k; ++i) {
        cin >> nodes[i];
    }
    
    if (nodes[0] == "null") return nullptr;
    
    TreeNode* root = new TreeNode(stoi(nodes[0]));
    queue<TreeNode*> q;
    q.push(root);
    
    int i = 1;
    while (!q.empty() && i < k) {
        TreeNode* curr = q.front();
        q.pop();
        
        if (i < k && nodes[i] != "null") {
            curr->left = new TreeNode(stoi(nodes[i]));
            q.push(curr->left);
        }
        i++;
        
        if (i < k && nodes[i] != "null") {
            curr->right = new TreeNode(stoi(nodes[i]));
            q.push(curr->right);
        }
        i++;
    }
    return root;
}

TreeNode* searchBST(TreeNode* root, int val) {
    if (root == nullptr || root->val == val) {
        return root;
    }
    if (val < root->val) {
        return searchBST(root->left, val);
    }
    return searchBST(root->right, val);
}

void preOrder(TreeNode* root) {
    if (root == nullptr) return;
    cout << root->val << " ";
    preOrder(root->left);
    preOrder(root->right);
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    TreeNode* root = buildTree();
    int val;
    cin >> val;
    
    TreeNode* result = searchBST(root, val);
    if (result == nullptr) {
        cout << "null\n";
    } else {
        preOrder(result);
        cout << "\n";
    }
    
    return 0;
}