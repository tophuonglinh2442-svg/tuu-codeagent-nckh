const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let lines = [];

rl.on('line', (line) => {
  lines.push(line);
});

rl.on('close', () => {
  if (lines.length < 2) return;
  
  let k = parseInt(lines[0].trim());
  let parts = lines[1].trim().split(/\s+/);
  
  if (k === 0 || parts[0] === 'null') {
    console.log('');
    return;
  }
  
  let values = parts.map(val => val === 'null' ? null : parseInt(val));
  
  class TreeNode {
    constructor(val) {
      this.val = val;
      this.left = null;
      this.right = null;
    }
  }
  
  let root = new TreeNode(values[0]);
  let queue = [root];
  let i = 1;
  
  while (i < values.length && queue.length > 0) {
    let curr = queue.shift();
    
    if (i < values.length && values[i] !== null) {
      curr.left = new TreeNode(values[i]);
      queue.push(curr.left);
    }
    i++;
    
    if (i < values.length && values[i] !== null) {
      curr.right = new TreeNode(values[i]);
      queue.push(curr.right);
    }
    i++;
  }
  
  let result = [];
  
  function inorder(node) {
    if (node === null) return;
    inorder(node.left);
    result.push(node.val);
    inorder(node.right);
  }
  
  inorder(root);
  
  console.log(result.join(' '));
});