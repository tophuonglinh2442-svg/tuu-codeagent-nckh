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

void inorder(TreeNode* root, vector<int>& result) {
    if (root == nullptr) {
        return;
    }
    inorder(root->left, result);
    result.push_back(root->val);
    inorder(root->right, result);
}

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int k;
    if (!(cin >> k)) return 0;
    
    if (k == 0) {
        return 0;
    }
    
    vector<string> nodes(k);
    for (int i = 0; i < k; ++i) {
        cin >> nodes[i];
    }
    
    if (nodes[0] == "null") {
        return 0;
    }
    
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
    
    vector<int> result;
    inorder(root, result);
    
    for (size_t j = 0; j < result.size(); ++j) {
        cout << result[j];
        if (j + 1 < result.size()) {
            cout << " ";
        }
    }
    cout << "\n";
    
    return 0;
}