#include <iostream>
#include <vector>
#include <queue>
#include <string>

using namespace std;

struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int k;
    if (!(cin >> k)) return 0;
    if (k == 0) return 0;
    
    vector<string> vals(k);
    for (int i = 0; i < k; ++i) {
        cin >> vals[i];
    }
    
    if (vals[0] == "null") return 0;
    
    TreeNode* root = new TreeNode(stoi(vals[0]));
    queue<TreeNode*> q;
    q.push(root);
    int i = 1;
    
    while (!q.empty() && i < k) {
        TreeNode* curr = q.front();
        q.pop();
        
        if (i < k && vals[i] != "null") {
            curr->left = new TreeNode(stoi(vals[i]));
            q.push(curr->left);
        }
        i++;
        
        if (i < k && vals[i] != "null") {
            curr->right = new TreeNode(stoi(vals[i]));
            q.push(curr->right);
        }
        i++;
    }
    
    queue<TreeNode*> bfsQ;
    bfsQ.push(root);
    
    while (!bfsQ.empty()) {
        int levelSize = bfsQ.size();
        for (int j = 0; j < levelSize; ++j) {
            TreeNode* node = bfsQ.front();
            bfsQ.pop();
            
            cout << node->val;
            if (j < levelSize - 1) {
                cout << " ";
            }
            
            if (node->left != nullptr) {
                bfsQ.push(node->left);
            }
            if (node->right != nullptr) {
                bfsQ.push(node->right);
            }
        }
        cout << "\n";
    }
    
    return 0;
}