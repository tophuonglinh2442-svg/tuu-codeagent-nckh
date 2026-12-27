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
  
  let n = parseInt(inputLines[0], 10);
  let arr = inputLines[1].split(/\s+/).map(Number);
  
  let insertPos = 0;
  
  for (let i = 0; i < n; i++) {
    if (arr[i] !== 0) {
      arr[insertPos] = arr[i];
      insertPos++;
    }
  }
  
  while (insertPos < n) {
    arr[insertPos] = 0;
    insertPos++;
  }
  
  console.log(arr.join(' '));
});