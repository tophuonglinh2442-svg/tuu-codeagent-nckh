const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let s = '';
let t = '';
let step = 0;

rl.question('', (answer1) => {
  s = answer1.trim();
  rl.question('', (answer2) => {
    t = answer2.trim();
    rl.close();
    
    if (s.length !== t.length) {
      console.log('NO');
      return;
    }
    
    const count = {};
    for (let i = 0; i < s.length; i++) {
      const charS = s[i];
      const charT = t[i];
      count[charS] = (count[charS] || 0) + 1;
      count[charT] = (count[charT] || 0) - 1;
    }
    
    let isAnagram = true;
    for (const key in count) {
      if (count[key] !== 0) {
        isAnagram = false;
        break;
      }
    }
    
    if (isAnagram) {
      console.log('YES');
    } else {
      console.log('NO');
    }
  });
});