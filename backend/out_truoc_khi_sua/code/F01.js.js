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
  const n = parseInt(firstLine[0]);
  const target = parseInt(firstLine[1]);
  
  const nums = inputLines[1].split(/\s+/).map(Number);
  
  const map = {};
  
  for (let i = 0; i < n; i++) {
    const complement = target - nums[i];
    
    if (complement in map) {
      console.log(map[complement] + ' ' + i);
      process.exit(0);
    }
    
    map[nums[i]] = i;
  }
});