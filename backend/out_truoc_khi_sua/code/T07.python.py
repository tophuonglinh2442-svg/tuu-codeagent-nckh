import sys


class TreeNode:

    def __init__(self, val=0):
        self.val = val
        self.left = None
        self.right = None


def build_tree(nodes):
    if not nodes or nodes[0] == "null":
        return None
    root = TreeNode(int(nodes[0]))
    queue = [root]
    i = 1
    while queue and i < len(nodes):
        current = queue.pop(0)
        if i < len(nodes) and nodes[i] != "null":
            current.left = TreeNode(int(nodes[i]))
            queue.append(current.left)
        i += 1
        if i < len(nodes) and nodes[i] != "null":
            current.right = TreeNode(int(nodes[i]))
            queue.append(current.right)
        i += 1
    return root


def insert_into_bst(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_into_bst(root.left, val)
    else:
        root.right = insert_into_bst(root.right, val)
    return root


def tree_to_level_order(root):
    if not root:
        return []
    result = []
    queue = [root]
    while queue:
        node = queue.pop(0)
        if node:
            result.append(str(node.val))
            queue.append(node.left)
            queue.append(node.right)
        else:
            result.append("null")
    while result and result[-1] == "null":
        result.pop()
    return result


def main():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    k = int(input_data[0])
    nodes = input_data[1 : k + 1]
    val = int(input_data[k + 1])
    root = build_tree(nodes)
    root = insert_into_bst(root, val)
    result = tree_to_level_order(root)
    print(" ".join(result))


if __name__ == "__main__":
    main()