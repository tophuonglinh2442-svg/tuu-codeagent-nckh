import sys
from collections import deque

class TreeNode:
    def __init__(self, val=0):
        self.val = val
        self.left = None
        self.right = None

class Codec:
    def serialize(self, root):
        res = []
        def dfs(node):
            if not node:
                res.append("null")
                return
            res.append(str(node.val))
            dfs(node.left)
            dfs(node.right)
        dfs(root)
        return ",".join(res)

    def deserialize(self, data):
        vals = deque(data.split(","))
        def dfs():
            val = vals.popleft()
            if val == "null":
                return None
            node = TreeNode(int(val))
            node.left = dfs()
            node.right = dfs()
            return node
        return dfs()

def build_tree(levels):
    if not levels or levels[0] == "null":
        return None
    root = TreeNode(int(levels[0]))
    queue = deque([root])
    i = 1
    while queue and i < len(levels):
        node = queue.popleft()
        if i < len(levels) and levels[i] != "null":
            node.left = TreeNode(int(levels[i]))
            queue.append(node.left)
        i += 1
        if i < len(levels) and levels[i] != "null":
            node.right = TreeNode(int(levels[i]))
            queue.append(node.right)
        i += 1
    return root

def level_order(root):
    if not root:
        return []
    res = []
    queue = deque([root])
    while queue:
        node = queue.popleft()
        if node:
            res.append(str(node.val))
            queue.append(node.left)
            queue.append(node.right)
        else:
            res.append("null")
    while res and res[-1] == "null":
        res.pop()
    return res

def main():
    lines = sys.stdin.read().split()
    if not lines:
        return
    k = int(lines[0])
    levels = lines[1:]
    root = build_tree(levels)
    codec = Codec()
    serialized = codec.serialize(root)
    deserialized_root = codec.deserialize(serialized)
    output_levels = level_order(deserialized_root)
    print(" ".join(output_levels))

if __name__ == "__main__":
    main()