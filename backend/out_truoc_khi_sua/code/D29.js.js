const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let inputLines = [];

rl.on('line', (line) => {
  if (line.trim() !== '') {
    inputLines.push(line.trim());
  }
});

rl.on('close', () => {
  if (inputLines.length < 2) return;
  const N = parseInt(inputLines[0], 10);
  const P = inputLines[1].split(/\s+/).map(Number);
  
  const dp = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0));
  
  for (let len = 2; len <= N; len++) {
    for (let i = 1; i <= N - len + 1; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;
      for (let k = i; k < j; k++) {
        const cost = dp[i][k] + dp[k + 1][j] + P[i - 1] * P[k] * P[j];
        if (cost < dp[i][j]) {
          dp[i][j] = cost;
        }
      }
    }
  }
  
  console.log(dp[1][N]);
});