const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let lines = [];

rl.on('line', (line) => {
  lines.push(line);
  if (lines.length === 2) {
    rl.close();
    solve(lines[0], lines[1]);
  }
});

function solve(A, B) {
  const n = A.length;
  const m = B.length;
  const dp = Array.from(Array(n + 1), () => Array(m + 1).fill(0));

  for (let i = 0; i <= n; i++) {
    dp[i][0] = i;
  }

  for (let j = 0; j <= m; j++) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (A[i - 1] === B[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        const insertOp = dp[i][j - 1];
        const deleteOp = dp[i - 1][j];
        const replaceOp = dp[i - 1][j - 1];
        dp[i][j] = 1 + Math.min(insertOp, deleteOp, replaceOp);
      }
    }
  }

  console.log(dp[n][m]);
}