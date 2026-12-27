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
  if (inputLines.length < 2) {
    process.exit(0);
  }
  
  const A = inputLines[0];
  const B = inputLines[1];
  const m = A.length;
  const n = B.length;
  
  let dp = Array.from(Array(m + 1), () => Array(n + 1).fill(0));
  
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (A[i - 1] === B[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  
  let i = m;
  let j = n;
  let lcsArray = [];
  
  while (i > 0 && j > 0) {
    if (A[i - 1] === B[j - 1]) {
      lcsArray.push(A[i - 1]);
      i--;
      j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  
  lcsArray.reverse();
  const lcsString = lcsArray.join('');
  
  console.log(dp[m][n]);
  console.log(lcsString);
});