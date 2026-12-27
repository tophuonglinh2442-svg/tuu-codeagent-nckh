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
  
  const n = parseInt(inputLines[0], 10);
  const cost = inputLines[1].split(/\s+/).map(Number);
  
  if (n <= 0) {
    console.log(0);
    return;
  }
  
  if (n === 1) {
    console.log(cost[0]);
    return;
  }
  
  let dp = new Array(n);
  dp[0] = cost[0];
  dp[1] = cost[1];
  
  for (let i = 2; i < n; i++) {
    dp[i] = cost[i] + Math.min(dp[i - 1], dp[i - 2]);
  }
  
  const minCost = Math.min(dp[n - 1], dp[n - 2]);
  console.log(minCost);
});