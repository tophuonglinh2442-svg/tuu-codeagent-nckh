class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def build_tree(k, values):
    if k == 0 or values[0] == 'null':
        return None
    root = TreeNode(int(values[0]))
    queue = [root]
    i = 1
    while i < k:
        current = queue.pop(0)
        if i < k and values[i] != 'null':
            current.left = TreeNode(int(values[i]))
            queue.append(current.left)
        i += 1
        if i < k and values[i] != 'null':
            current.right = TreeNode(int(values[i]))
            queue.append(current.right)
        i += 1
    return root

def search_bst(root, val):
    current = root
    while current is not None:
        if current.val == val:
            return current
        if val < current.val:
            current = current.left
        else:
            current = current.right
    return None

def preorder_traversal(root, result):
    if root is None:
        return
    result.append(str(root.val))
    preorder_traversal(root.left, result)
    preorder_traversal(root.right, result)

import sys

def main():
    input_data = sys.stdin.read().splitlines()
    if not input_data:
        return
    k = int(input_data[0].strip())
    if k == 0:
        print("null")
        return
    values = input_data[1].strip().split()
    val = int(input_data[2].strip())
    root = build_tree(k, values)
    target_node = search_bst(root, val)
    if target_node is None:
        print("null")
    else:
        result = []
        preorder_traversal(target_node, result)
        print(" ".join(result))

if __name__ == '__main__':
    main()