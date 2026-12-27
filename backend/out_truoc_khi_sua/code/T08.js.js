const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
  }
}

function buildTree(arr) {
  if (!arr || arr.length === 0 || arr[0] === 'null') {
    return null;
  }
  const root = new TreeNode(Number(arr[0]));
  const queue = [root];
  let i = 1;
  while (i < arr.length) {
    const curr = queue.shift();
    if (i < arr.length && arr[i] !== 'null') {
      curr.left = new TreeNode(Number(arr[i]));
      queue.push(curr.left);
    }
    i++;
    if (i < arr.length && arr[i] !== 'null') {
      curr.right = new TreeNode(Number(arr[i]));
      queue.push(curr.right);
    }
    i++;
  }
  return root;
}

function findNode(root, val) {
  if (!root) {
    return null;
  }
  if (root.val === val) {
    return root;
  }
  const left = findNode(root.left, val);
  if (left) {
    return left;
  }
  return findNode(root.right, val);
}

function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) {
    return root;
  }
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) {
    return root;
  }
  return left ? left : right;
}

let lines = [];l.on('line', (line) => {
  lines.push(line);
});

rl.on('close', () => {
  if (lines.length < 3) {
    return;
  }
  const K = parseInt(lines[0].trim(), 10);
  const arr = lines[1].trim().split(/\s+/);
  const pq = lines[2].trim().split(/\s+/);
  const pVal = Number(pq[0]);
  const qVal = Number(pq[1]);
  
  const root = buildTree(arr);
  const p = findNode(root, pVal);
  const q = findNode(root, qVal);
  
  const lca = lowestCommonAncestor(root, p, q);
  if (lca) {
    console.log(lca.val);
  }
});