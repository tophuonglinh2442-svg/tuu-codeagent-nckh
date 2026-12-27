const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let n = 0;
let nums = [];

rl.question('', (line1) => {
  n = parseInt(line1.trim(), 10);
  rl.question('', (line2) => {
    nums = line2.trim().split(/\s+/).map(Number);
    
    const answer = new Array(n).fill(1);
    
    let leftProduct = 1;
    for (let i = 0; i < n; i++) {
      answer[i] = leftProduct;
      leftProduct *= nums[i];
    }
    
    let rightProduct = 1;
    for (let i = n - 1; i >= 0; i--) {
      answer[i] *= rightProduct;
      rightProduct *= nums[i];
    }
    
    console.log(answer.join(' '));
    
    rl.close();
  });
});