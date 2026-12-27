import sys
from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def build_tree():
    lines = sys.stdin.read().split()
    if not lines:
        return None
    k = int(lines[0])
    if k == 0:
        return None
    values = lines[1:]
    if values[0] == "null":
        return None
    root = TreeNode(int(values[0]))
    queue = deque([root])
    i = 1
    while queue and i < len(values):
        current = queue.popleft()
        if i < len(values) and values[i] != "null":
            current.left = TreeNode(int(values[i]))
            queue.append(current.left)
        i += 1
        if i < len(values) and values[i] != "null":
            current.right = TreeNode(int(values[i]))
            queue.append(current.right)
        i += 1
    return root

def inorder_traversal(root):
    result = []
    stack = []
    current = root
    while current or stack:
        while current:
            stack.append(current)
            current = current.left
        current = stack.pop()
        result.append(str(current.val))
        current = current.right
    return result

def main():
    root = build_tree()
    result = inorder_traversal(root)
    print(" ".join(result))

if __name__ == "__main__":
    main()