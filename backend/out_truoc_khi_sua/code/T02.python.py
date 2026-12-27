import sys
from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def build_tree(values):
    if not values or values[0] == "null":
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

def max_depth(root):
    if not root:
        return 0
    left_depth = max_depth(root.left)
    right_depth = max_depth(root.right)
    return max(left_depth, right_depth) + 1

def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    k = int(input_data[0])
    values = input_data[1:]
    root = build_tree(values)
    result = max_depth(root)
    print(result)

if __name__ == "__main__":
    main()