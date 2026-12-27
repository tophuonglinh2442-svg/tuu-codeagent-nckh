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
  
  const firstLine = inputLines[0].split(/\s+/);
  const N = parseInt(firstLine[0]);
  const S = parseInt(firstLine[1]);
  
  const coins = inputLines[1].split(/\s+/).map(Number);
  
  const dp = new Array(S + 1).fill(Infinity);
  dp[0] = 0;
  
  for (let i = 1; i <= S; i++) {
    for (let j = 0; j < N; j++) {
      if (i >= coins[j]) {
        if (dp[i - coins[j]] + 1 < dp[i]) {
          dp[i] = dp[i - coins[j]] + 1;
        }
      }
    }
  }
  
  if (dp[S] === Infinity) {
    console.log(-1);
  } else {
    console.log(dp[S]);
  }
});