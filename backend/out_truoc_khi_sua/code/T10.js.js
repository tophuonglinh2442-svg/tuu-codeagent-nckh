const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function buildTree(arr) {
  if (!arr || arr.length === 0 || arr[0] === 'null') return null;
  
  const root = { val: parseInt(arr[0]), left: null, right: null };
  const queue = [root];
  let i = 1;
  
  while (queue.length > 0 && i < arr.length) {
    const curr = queue.shift();
    
    if (i < arr.length && arr[i] !== 'null') {
      curr.left = { val: parseInt(arr[i]), left: null, right: null };
      queue.push(curr.left);
    }
    i++;
    
    if (i < arr.length && arr[i] !== 'null') {
      curr.right = { val: parseInt(arr[i]), left: null, right: null };
      queue.push(curr.right);
    }
    i++;
  }
  
  return root;
}

function maxPathSum(root) {
  let maxSum = -Infinity;
  
  function dfs(node) {
    if (!node) return 0;
    
    const leftMax = Math.max(0, dfs(node.left));
    const rightMax = Math.max(0, dfs(node.right));
    
    const currentPathSum = node.val + leftMax + rightMax;
    maxSum = Math.max(maxSum, currentPathSum);
    
    return node.val + Math.max(leftMax, rightMax);
  }
  
  dfs(root);
  return maxSum;
}

rl.question('', (kStr) => {
  rl.question('', (line2) => {
    const K = parseInt(kStr.trim());
    const parts = line2.trim().split(/\s+/);
    const root = buildTree(parts);
    const result = maxPathSum(root);
    console.log(result);
    rl.close();
  });
});