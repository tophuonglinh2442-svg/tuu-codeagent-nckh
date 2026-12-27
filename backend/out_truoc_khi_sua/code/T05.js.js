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

rl.question('', (kStr) => {
  rl.question('', (line) => {
    rl.close();
    
    const k = parseInt(kStr.trim(), 10);
    if (k === 0 || !line.trim()) {
      return;
    }
    
    const parts = line.trim().split(/\s+/);
    const values = parts.map(p => p === 'null' ? null : parseInt(p, 10));
    
    const root = new TreeNode(values[0]);
    const queue = [root];
    let i = 1;
    
    while (i < values.length && queue.length > 0) {
      const curr = queue.shift();
      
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
    
    const result = [];
    const bfsQueue = [root];
    
    while (bfsQueue.length > 0) {
      const levelSize = bfsQueue.length;
      const currentLevel = [];
      
      for (let j = 0; j < levelSize; j++) {
        const node = bfsQueue.shift();
        currentLevel.push(node.val);
        
        if (node.left !== null) {
          bfsQueue.push(node.left);
        }
        
        if (node.right !== null) {
          bfsQueue.push(node.right);
        }
      }
      
      result.push(currentLevel.join(' '));
    }
    
    console.log(result.join('\n'));
  });
});