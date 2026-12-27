import sys


class TreeNode:

    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build_tree(nodes):
    if not nodes or nodes[0] == 'null':
        return None
    root = TreeNode(int(nodes[0]))
    queue = [root]
    i = 1
    while queue and i < len(nodes):
        current = queue.pop(0)
        if i < len(nodes) and nodes[i] != 'null':
            current.left = TreeNode(int(nodes[i]))
            queue.append(current.left)
        i += 1
        if i < len(nodes) and nodes[i] != 'null':
            current.right = TreeNode(int(nodes[i]))
            queue.append(current.right)
        i += 1
    return root


def in_order_traversal(root, result):
    if not root:
        return
    in_order_traversal(root.left, result)
    result.append(root.val)
    in_order_traversal(root.right, result)


def main():
    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    n = int(lines[0].strip())
    nodes = lines[1].strip().split()
    k = int(lines[2].strip())
    root = build_tree(nodes)
    result = []
    in_order_traversal(root, result)
    print(result[k - 1])


if __name__ == '__main__':
    main()