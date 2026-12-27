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
  
  let lineIdx = 0;
  let [N, M] = lines[lineIdx++].split(' ').map(Number);
  
  let adj = Array.from({ length: N + 1 }, () => []);
  
  for (let i = 0; i < M; i++) {
    let [u, v, w] = lines[lineIdx++].split(' ').map(Number);
    adj[u].push({ to: v, weight: w });
    adj[v].push({ to: u, weight: w });
  }
  
  let [S, T] = lines[lineIdx++].split(' ').map(Number);
  
  let dist = Array(N + 1).fill(Infinity);
  let visited = Array(N + 1).fill(false);
  
  dist[S] = 0;
  
  for (let i = 1; i <= N; i++) {
    let u = -1;
    let minDist = Infinity;
    
    for (let j = 1; j <= N; j++) {
      if (!visited[j] && dist[j] < minDist) {
        minDist = dist[j];
        u = j;
      }
    }
    
    if (u === -1) {
      break;
    }
    
    visited[u] = true;
    
    for (let edge of adj[u]) {
      let v = edge.to;
      let weight = edge.weight;
      
      if (!visited[v] && dist[u] + weight < dist[v]) {
        dist[v] = dist[u] + weight;
      }
    }
  }
  
  if (dist[T] === Infinity) {
    console.log(-1);
  } else {
    console.log(dist[T]);
  }
});