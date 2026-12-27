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
  
  const n = parseInt(inputLines[0], 10);
  const arr = inputLines[1].split(/\s+/).map(Number);
  
  if (n === 0) {
    console.log(0);
    console.log('');
    return;
  }
  
  const dp = new Array(n).fill(1);
  const prev = new Array(n).fill(-1);
  
  let maxLength = 1;
  let maxIndex = 0;
  
  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (arr[i] > arr[j]) {
        if (dp[j] + 1 > dp[i]) {
          dp[i] = dp[j] + 1;
          prev[i] = j;
        }
      }
    }
    if (dp[i] > maxLength) {
      maxLength = dp[i];
      maxIndex = i;
    }
  }
  
  let lis = [];
  let curr = maxIndex;
  
  while (curr !== -1) {
    lis.push(arr[curr]);
    curr = prev[curr];
  }
  
  lis.reverse();
  
  console.log(maxLength);
  console.log(lis.join(' '));
});