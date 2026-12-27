const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('', (input) => {
  const n = parseInt(input.trim(), 10);
  
  if (n === 0) {
    console.log(0);
    rl.close();
    return;
  }
  
  if (n === 1) {
    console.log(1);
    rl.close();
    return;
  }
  
  let prev2 = 0;
  let prev1 = 1;
  let current = 0;
  
  for (let i = 2; i <= n; i++) {
    current = prev1 + prev2;
    prev2 = prev1;
    prev1 = current;
  }
  
  console.log(current);
  rl.close();
});