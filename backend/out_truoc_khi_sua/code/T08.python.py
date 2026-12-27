import sys
from collections import deque

class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

def build_tree(tokens):
    if not tokens or tokens[0] == "null":
        return None
    root = TreeNode(int(tokens[0]))
    queue = deque([root])
    i = 1
    while queue and i < len(tokens):
        current = queue.popleft()
        if i < len(tokens) and tokens[i] != "null":
            current.left = TreeNode(int(tokens[i]))
            queue.append(current.left)
        i += 1
        if i < len(tokens) and tokens[i] != "null":
            current.right = TreeNode(int(tokens[i]))
            queue.append(current.right)
        i += 1
    return root

def lowestCommonAncestor(root, p, q):
    if not root:
        return None
    if root.val == p or root.val == q:
        return root
    left = lowestCommonAncestor(root.left, p, q)
    right = lowestCommonAncestor(root.right, p, q)
    if left and right:
        return root
    return left if left else right

def main():
    lines = sys.stdin.read().split()
    if not lines:
        return
    K = int(lines[0])
    tokens = lines[1:K+1]
    p = int(lines[K+1])
    q = int(lines[K+2])
    root = build_tree(tokens)
    lca = lowestCommonAncestor(root, p, q)
    if lca:
        print(lca.val)

if __name__ == "__main__":
    main()