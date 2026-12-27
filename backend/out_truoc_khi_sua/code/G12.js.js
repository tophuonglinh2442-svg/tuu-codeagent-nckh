const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let lines = [];

rl.on('line', (line) => {
  if (line.trim() !== '') {
    lines.push(line.trim());
  });
});

rl.on('close', () => {
  if (lines.length === 0) return;
  
  let firstLine = lines[0].split(/\s+/);
  let N = parseInt(firstLine[0]);
  let M = parseInt(firstLine[1]);
  
  let adj = Array.from({ length: N + 1 }, () => []);
  
  for (let i = 1; i <= M; i++) {
    let parts = lines[i].split(/\s+/);
    let u = parseInt(parts[0]);
    let v = parseInt(parts[1]);
    let w = parseInt(parts[2]);
    adj[u].push({ to: v, weight: w });
  }
  
  let S = parseInt(lines[M + 1]);
  
  let dist = Array(N + 1).fill(Infinity);
  dist[S] = 0;
  
  let visited = Array(N + 1).fill(false);
  
  for (let i = 1; i <= N; i++) {
    let u = -1;
    let minDist = Infinity;
    
    for (let j = 1; j <= N; j++) {
      if (!visited[j] && dist[j] < minDist) {
        minDist = dist[j];
        u = j;
      }
    }
    
    if (u === -1 || minDist === Infinity) {
      break;
    }
    
    visited[u] = true;
    
    for (let edge of adj[u]) {
      let v = edge.to;
      let weight = edge.weight;
      if (dist[u] + weight < dist[v]) {
        dist[v] = dist[u] + weight;
      }
    }
  }
  
  let maxDist = 0;
  for (let i = 1; i <= N; i++) {
    if (dist[i] === Infinity) {
      console.log("-1");
      return;
    }
    if (dist[i] > maxDist) {
      maxDist = dist[i];
    }
  }
  
  console.log(maxDist);
});