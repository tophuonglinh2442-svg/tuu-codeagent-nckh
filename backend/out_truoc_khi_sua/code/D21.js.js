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
    return;
  }
  
  const n = parseInt(inputLines[0], 10);
  const arr = inputLines[1].split(/\s+/).map(Number);
  
  if (n <= 0) {
    console.log(0);
    return;
  }
  
  const dp = new Array(n).fill(1);
  
  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (arr[i] > arr[j]) {
        dp[i] = Math.max(dp[i], dp[j] + 1);
      }
    }
  }
  
  const maxLength = Math.max(...dp);
  
  console.log(maxLength);
});