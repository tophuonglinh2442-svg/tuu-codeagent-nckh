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
  const arr = inputLines[1].split(/\s+/).map(Number);
  
  let maxSum = arr[0];
  let currentSum = arr[0];
  
  for (let i = 1; i < n; i++) {
    currentSum = Math.max(arr[i], currentSum + arr[i]);
    maxSum = Math.max(maxSum, currentSum);
  }
  
  console.log(maxSum);
});