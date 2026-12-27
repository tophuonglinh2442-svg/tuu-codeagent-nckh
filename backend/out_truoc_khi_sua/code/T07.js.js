const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let lines = [];

rl.on('line', (line) => {
  if (line.trim() !== '') {
    lines.push(line.trim());
  }
  if (lines.length === 3) {
    rl.close();
    processData(lines);
  }
});

function TreeNode(val) {
  this.val = val;
  this.left = null;
  this.right = null;
}

function processData(lines) {
  const K = parseInt(lines[0], 10);
  const parts = lines[1].split(/\s+/);
  const val = parseInt(lines[2], 10);

  if (K === 0 || parts[0] === 'null') {
    console.log(val);
    return;
  }

  const root = new TreeNode(parseInt(parts[0], 10));
  const queue = [root];
  let i = 1;

  while (i < parts.length && queue.length > 0) {
    const curr = queue.shift();
    
    if (i < parts.length) {
      if (parts[i] !== 'null') {
        curr.left = new TreeNode(parseInt(parts[i], 10));
        queue.push(curr.left);
      }
      i++;
    }

    if (i < parts.length) {
      if (parts[i] !== 'null') {
        curr.right = new TreeNode(parseInt(parts[i], 10));
        queue.push(curr.right);
      }
      i++;
    }
  }

  insertIntoBST(root, val);
  
  const res = levelOrderTraversal(root);
  console.log(res.join(' '));
}

function insertIntoBST(root, val) {
  if (root === null) {
    return new TreeNode(val);
  }
  if (val < root.val) {
    root.left = insertIntoBST(root.left, val);
  } else {
    root.right = insertIntoBST(root.right, val);
  }
  return root;
}

function levelOrderTraversal(root) {
  if (!root) return [];
  const result = [];
  const queue = [root];

  while (queue.length > 0) {
    const node = queue.shift();
    if (node) {
      result.push(node.val);
      queue.push(node.left);
      queue.push(node.right);
    } else {
      result.push('null');
    }
  }

  while (result.length > 0 && result[result.length - 1] === 'null') {
    result.pop();
  }

  return result;
}