const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function isPowerOfTwo(n) {
  if (n === 1) {
    return true;
  }
  if (n < 1 || n % 2 !== 0) {
    return false;
  }
  return isPowerOfTwo(n / 2);
}

rl.question('', (answer) => {
  const n = parseInt(answer.trim(), 10);
  const result = isPowerOfTwo(n);
  if (result) {
    console.log('YES');
  } else {
    console.log('NO');
  }
  rl.close();
});