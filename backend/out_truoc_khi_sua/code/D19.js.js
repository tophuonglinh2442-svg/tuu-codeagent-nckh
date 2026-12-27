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
});

rl.on('close', () => {
  if (lines.length === 0) return;
  
  const [N, C] = lines[0].split(/\s+/).map(Number);
  const weights = [];
  const values = [];
  
  for (let i = 1; i <= N; i++) {
    const [w, v] = lines[i].split(/\s+/).map(Number);
    weights.push(w);
    values.push(v);
  }
  
  const dp = Array.from({ length: N + 1 }, () => Array(C + 1).fill(0));
  
  for (let i = 1; i <= N; i++) {
    for (let w = 0; w <= C; w++) {
      if (weights[i - 1] <= w) {
        const include = values[i - 1] + dp[i - 1][w - weights[i - 1]];
        const exclude = dp[i - 1][w];
        dp[i][w] = Math.max(include, exclude);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }
  
  console.log(dp[N][C]);
});