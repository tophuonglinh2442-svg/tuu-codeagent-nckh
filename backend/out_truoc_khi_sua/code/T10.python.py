import sys
from collections import deque

class TreeNode:
    def __init__(self, val=0):
        self.val = val
        self.left = None
        self.right = None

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

def max_path_sum(root):
    max_sum = float('-inf')
    def helper(node):
        nonlocal max_sum
        if not node:
            return 0
        left_max = max(helper(node.left), 0)
        right_max = max(helper(node.right), 0)
        current_path_sum = node.val + left_max + right_max
        max_sum = max(max_sum, current_path_sum)
        return node.val + max(left_max, right_max)
    helper(root)
    return max_sum

def main():
    lines = sys.stdin.read().split()
    if not lines:
        return
    k = int(lines[0])
    values = lines[1:]
    root = build_tree(values)
    result = max_path_sum(root)
    print(result)

if __name__ == '__main__':
    main()