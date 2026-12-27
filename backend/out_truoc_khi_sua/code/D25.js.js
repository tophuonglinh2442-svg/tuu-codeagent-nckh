const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let lines = [];

rl.on('line', (line) => {
  if (line.trim() !== '') {
    lines.push(line.trim());
  }
});

rl.on('close', () => {
  if (lines.length === 0) return;
  
  const [nStr, cStr] = lines[0].split(/\s+/);
  const N = parseInt(nStr, 10);
  const C = parseInt(cStr, 10);
  
  let items = [];
  for (let i = 1; i <= N; i++) {
    const parts = lines[i].split(/\s+/);
    const w = parseInt(parts[0], 10);
    const v = parseInt(parts[1], 10);
    items.push({ w: w, v: v, ratio: v / w });
  }
  
  items.sort((a, b) => b.ratio - a.ratio);
  
  let maxVal = 0;
  
  function bound(i, weight, value) {
    let boundVal = value;
    let totalWeight = weight;
    while (i < N && totalWeight + items[i].w <= C) {
      totalWeight += items[i].w;
      boundVal += items[i].v;
      i++;
    }
    if (i < N) {
      boundVal += (C - totalWeight) * items[i].ratio;
    }
    return boundVal;
  }
  
  function search(i, weight, value) {
    if (weight > C) return;
    if (value > maxVal) {
      maxVal = value;
    }
    if (i === N) return;
    
    if (bound(i, weight, value) <= maxVal) {
      return;
    }
    
    search(i + 1, weight + items[i].w, value + items[i].v);
    search(i + 1, weight, value);
  }
  
  search(0, 0, 0);
  
  console.log(maxVal);
});