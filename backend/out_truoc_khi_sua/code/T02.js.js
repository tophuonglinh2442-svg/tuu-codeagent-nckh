const readline = require('readline');

class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
  }
}

function buildTree(arr) {
  if (!arr || arr.length === 0 || arr[0] === null) {
    return null;
  }
  
  const root = new TreeNode(arr[0]);
  const queue = [root];
  let i = 1;
  
  while (queue.length > 0 && i < arr.length) {
    const current = queue.shift();
    
    if (i < arr.length && arr[i] !== null) {
      current.left = new TreeNode(arr[i]);
      queue.push(current.left);
    }
    i++;
    
    if (i < arr.length && arr[i] !== null) {
      current.right = new TreeNode(arr[i]);
      queue.push(current.right);
    }
    i++;
  }
  
  return root;
}

function maxDepth(root) {
  if (root === null) {
    return 0;
  }
  
  const leftDepth = maxDepth(root.left);
  const rightDepth = maxDepth(root.right);
  
  return Math.max(leftDepth, rightDepth) + 1;
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let k = 0;
let arr = [];

rl.question('', (answer1) => {
  k = parseInt(answer1.trim());
  
  rl.question('', (answer2) => {
    const tokens = answer2.trim().split(/\s+/);
    
    arr = tokens.map(item => item === 'null' ? null : parseInt(item));
    
    const root = buildTree(arr);
    
    const depth = maxDepth(root);
    
    console.log(depth);
    
    rl.close();
  });
});