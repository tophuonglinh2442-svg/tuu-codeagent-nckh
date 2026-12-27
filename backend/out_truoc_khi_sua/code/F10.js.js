const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function generateParenthesis(n) {
  const result = [];
  
  function backtrack(current, open, close) {
    if (current.length === 2 * n) {
      result.push(current);
      return;
    }
    
    if (open < n) {
      backtrack(current + '(', open + 1, close);
    }
    
    if (close < open) {
      backtrack(current + ')', open, close + 1);
    }
  }
  
  backtrack('', 0, 0);
  return result;
}

rl.question('', (answer) => {
  const n = parseInt(answer.trim(), 10);
  const combinations = generateParenthesis(n);
  
  for (let i = 0; i < combinations.length; i++) {
    console.log(combinations[i]);
  }
  
  rl.close();
});