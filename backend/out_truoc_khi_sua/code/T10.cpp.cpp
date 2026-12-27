#iostream
#vector
#queue
#string
#sstream
#algorithm

using namespace std;

struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
private:
    int maxSum;
    
    int maxGain(TreeNode* node) {
        if (node == nullptr) {
            return 0;
        }
        
        int leftGain = max(0, maxGain(node->left));
        int rightGain = max(0, maxGain(node->right));
        
        int currentPathSum = node->val + leftGain + rightGain;
        
        maxSum = max(maxSum, currentPathSum);
        
        return node->val + max(leftGain, rightGain);
    }

public:
    int maxPathSum(TreeNode* root) {
        maxSum = -1e9;
        maxGain(root);
        return maxSum;
    }
};

TreeNode* buildTree(const vector<string>& parts) {
    if (parts.empty() || parts[0] == "null") {
        return nullptr;
    }
    
    TreeNode* root = new TreeNode(stoi(parts[0]));
    queue<TreeNode*> q;
    q.push(root);
    
    int i = 1;
    while (!q.empty() && i < parts.size()) {
        TreeNode* curr = q.front();
        q.pop();
        
        if (parts[i] != "null") {
            curr->left = new TreeNode(stoi(parts[i]));
            q.push(curr->left);
        }
        i++;
        
        if (i < parts.size() && parts[i] != "null") {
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
    
    int n;
    if (!(cin >> n)) return 0;
    
    vector<string> parts(n);
    for (int i = 0; i < n; ++i) {
        cin >> parts[i];
    }
    
    TreeNode* root = buildTree(parts);
    
    Solution solution;
    int result = solution.maxPathSum(root);
    
    cout << result << "\n";
    
    return 0;
}