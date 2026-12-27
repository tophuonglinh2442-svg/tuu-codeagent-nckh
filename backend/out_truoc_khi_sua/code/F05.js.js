const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('', (s) => {
  const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const reversed = cleaned.split('').reverse().join('');
  
  if (cleaned === reversed) {
    console.log('YES');
  } else {
    console.log('NO');
  }
  
  rl.close();
});