const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('', (s) => {
  const reversed = s.split('').reverse().join('');
  console.log(reversed);
  rl.close();
});