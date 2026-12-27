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
  
  let firstLine = lines[0].split(/\s+/);
  let M = parseInt(firstLine[0]);
  let N = parseInt(firstLine[1]);
  
  let grid = [];
  let lineIndex = 1;
  
  for (let i = 0; i < M; i++) {
    if (lineIndex < lines.length) {
      let row = lines[lineIndex].split(/\s+/).map(Number);
      grid.push(row);
      lineIndex++;
    }
  }
  
  let dp = Array.from({ length: M }, () => Array(N).fill(0));
  
  dp[0][0] = grid[0][0];
  
  for (let j = 1; j < N; j++) {
    dp[0][j] = dp[0][j - 1] + grid[0][j];
  }
  
  for (let i = 1; i < M; i++) {
    dp[i][0] = dp[i - 1][0] + grid[i][0];
  }
  
  for (let i = 1; i < M; i++) {
    for (let j = 1; j < N; j++) {
      let minPrev = Math.min(dp[i - 1][j], dp[i][j - 1]);
      dp[i][j] = minPrev + grid[i][j];
    }
  }
  
  console.log(dp[M - 1][N - 1]);
});