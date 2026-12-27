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

let inputLines = [];

rl.on('line', (line) => {
  inputLines.push(line.trim());
  if (inputLines.length === 3) {
    rl.close();
    processData(inputLines);
  }
});

function processData(lines) {
  const K = parseInt(lines[0], 10);
  if (K === 0 || lines[1] === 'null') {
    console.log('null');
    return;
  }
  
  const parts = lines[1].split(/\s+/);
  const valToFind = parseInt(lines[2], 10);
  
  const root = buildTree(parts);
  const targetNode = searchBST(root, valToFind);
  
  if (!targetNode) {
    console.log('null');
  } else {
    const result = [];
    preOrder(targetNode, result);
    console.log(result.join(' '));
  }
}

function buildTree(arr) {
  if (arr.length === 0 || arr[0] === 'null') {
    return null;
  }
  
  const root = new TreeNode(parseInt(arr[0], 10));
  const queue = [root];
  let i = 1;
  
  while (queue.length > 0 && i < arr.length) {
    const curr = queue.shift();
    
    if (i < arr.length && arr[i] !== 'null') {
      curr.left = new TreeNode(parseInt(arr[i], 10));
      queue.push(curr.left);
    }
    i++;
    
    if (i < arr.length && arr[i] !== 'null') {
      curr.right = new TreeNode(parseInt(arr[i], 10));
      queue.push(curr.right);
    }
    i++;
  }
  
  return root;
}

function searchBST(root, val) {
  if (root === null || root.val === val) {
    return root;
  }
  if (val < root.val) {
    return searchBST(root.left, val);
  }
  return searchBST(root.right, val);
}

function preOrder(node, result) {
  if (node === null) {
    return;
  }
  result.push(node.val);
  preOrder(node.left, result);
  preOrder(node.right, result);
}