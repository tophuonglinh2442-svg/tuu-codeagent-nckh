const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let inputLines = [];

rl.on('line', (line) => {
  inputLines.push(line.trim());
});

rl.on('close', () => {
  if (inputLines.length < 2) return;
  
  const k = parseInt(inputLines[0], 10);
  if (k === 0 || inputLines[1] === 'null') {
    console.log('YES');
    return;
  }
  
  const parts = inputLines[1].split(/\s+/);
  let values = parts.map(p => p === 'null' ? null : parseInt(p, 10));
  
  if (values.length === 0 || values[0] === null) {
    console.log('YES');
    return;
  }
  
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
    
    if (i < values.length) {
      if (values[i] !== null) {
        curr.left = new TreeNode(values[i]);
        queue.push(curr.left);
      }
      i++;
    }
    
    if (i < values.length) {
      if (values[i] !== null) {
        curr.right = new TreeNode(values[i]);
        queue.push(curr.right);
      }
      i++;
    }
  }
  
  function validate(node, minVal, maxVal) {
    if (node === null) {
      return true;
    }
    if ((minVal !== null && node.val <= minVal) || (maxVal !== null && node.val >= maxVal)) {
      return false;
    }
    return validate(node.left, minVal, node.val) && validate(node.right, node.val, maxVal);
  }
  
  let isValid = validate(root, null, null);
  
  if (isValid) {
    console.log('YES');
  } else {
    console.log('NO');
  }
});