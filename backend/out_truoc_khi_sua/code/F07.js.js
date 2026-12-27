const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function fib(n) {
  if (n === 0) {
    return 0;
  }
  if (n === 1) {
    return 1;
  }
  return fib(n - 1) + fib(n - 2);
}

rl.question('', (answer) => {
  const n = parseInt(answer.trim(), 10);
  const result = fib(n);
  console.log(result);
  rl.close();
});