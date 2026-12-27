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
  }
});

rl.on('close', () => {
  const n = parseInt(lines[0], 10);
  const parts = lines[1].split(',');
  const k = parseInt(lines[2], 10);
  
  if (parts.length === 0 || parts[0] === 'null') {
    return;
  }
  
  const nodes = parts.map(val => val === 'null' ? null : parseInt(val, 10));
  const root = { val: nodes[0], left: null, right: null };
  const queue = [root];
  let i = 1;
  
  while (i < nodes.length && queue.length > 0) {
    const curr = queue.shift();
    
    if (i < nodes.length) {
      if (nodes[i] !== null) {
        curr.left = { val: nodes[i], left: null, right: null };
        queue.push(curr.left);
      }
      i++;
    }
    
    if (i < nodes.length) {
      if (nodes[i] !== null) {
        curr.right = { val: nodes[i], left: null, right: null };
        queue.push(curr.right);
      }
      i++;
    }
  }
  
  const inorder = [];
  
  function traverse(node) {
    if (node === null) {
      return;
    }
    traverse(node.left);
    inorder.push(node.val);
    traverse(node.right);
  }
  
  traverse(root);
  console.log(inorder[k - 1]);
});