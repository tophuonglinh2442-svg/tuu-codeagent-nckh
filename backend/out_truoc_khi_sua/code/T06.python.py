import sys


class TreeNode:

  def __init__(self, val=0, left=None, right=None):
    self.val = val
    self.left = left
    self.right = right


def build_tree(tokens):
  if not tokens or tokens[0] == "null":
    return None
  root = TreeNode(int(tokens[0]))
  queue = [root]
  i = 1
  while i < len(tokens):
    curr = queue.pop(0)
    if i < len(tokens) and tokens[i] != "null":
      curr.left = TreeNode(int(tokens[i]))
      queue.append(curr.left)
    i += 1
    if i < len(tokens) and tokens[i] != "null":
      curr.right = TreeNode(int(tokens[i]))
      queue.append(curr.right)
    i += 1
  return root


def is_valid_bst(node, min_val, max_val):
  if node is None:
    return True
  if (min_val is not None and node.val <= min_val) or (
      max_val is not None and node.val >= max_val
  ):
    return False
  return is_valid_bst(node.left, min_val, node.val) and is_valid_bst(
      node.right, node.val, max_val
  )


def main():
  lines = sys.stdin.read().split()
  if not lines:
    return
  k = int(lines[0])
  tokens = lines[1:]
  root = build_tree(tokens)
  if is_valid_bst(root, None, None):
    print("YES")
  else:
    print("NO")


if __name__ == "__main__":
  main()