const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let n = 0;
let prices = [];

rl.question('', (answer1) => {
  n = parseInt(answer1.trim());
  rl.question('', (answer2) => {
    prices = answer2.trim().split(/\s+/).map(Number);
    
    let minPrice = prices[0];
    let maxProfit = 0;
    
    for (let i = 1; i < n; i++) {
      let currentPrice = prices[i];
      let potentialProfit = currentPrice - minPrice;
      
      if (potentialProfit > maxProfit) {
        maxProfit = potentialProfit;
      }
      
      if (currentPrice < minPrice) {
        minPrice = currentPrice;
      }
    }
    
    console.log(maxProfit);
    rl.close();
  });
});