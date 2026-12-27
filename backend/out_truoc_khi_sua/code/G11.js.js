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
  
  let firstLine = lines[0].split(/\s+/);
  let n = parseInt(firstLine[0]);
  let m = parseInt(firstLine[1]);
  
  let adj = Array.from({ length: n + 1 }, () => []);
  
  for (let i = 1; i <= m; i++) {
    let parts = lines[i].split(/\s+/);
    let u = parseInt(parts[0]);
    let v = parseInt(parts[1]);
    let w = parseInt(parts[2]);
    adj[u].push({ to: v, weight: w });
    adj[v].push({ to: u, weight: w });
  }
  
  let startNode = parseInt(lines[m + 1]);
  
  let visited = Array(n + 1).fill(false);
  let minWeight = Array(n + 1).fill(Infinity);
  minWeight[startNode] = 0;
  
  let totalWeight = 0;
  let count = 0;
  
  for (let i = 1; i <= n; i++) {
    let u = -1;
    let currentMin = Infinity;
    
    for (let j = 1; j <= n; j++) {
      if (!visited[j] && minWeight[j] < currentMin) {
        currentMin = minWeight[j];
        u = j;
      }
    }
    
    if (u === -1) break;
    
    visited[u] = true;
    totalWeight += currentMin;
    count++;
    
    for (let edge of adj[u]) {
      let v = edge.to;
      let weight = edge.weight;
      if (!visited[v] && weight < minWeight[v]) {
        minWeight[v] = weight;
      }
    }
  }
  
  console.log(totalWeight);
});