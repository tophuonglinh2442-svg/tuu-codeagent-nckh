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
  let N = parseInt(firstLine[0]);
  let M = parseInt(firstLine[1]);
  
  let adj = Array.from({ length: N + 1 }, () => []);
  
  for (let i = 1; i <= M; i++) {
    let parts = lines[i].split(/\s+/);
    let u = parseInt(parts[0]);
    let v = parseInt(parts[1]);
    adj[u].push(v);
    adj[v].push(u);
  }
  
  for (let i = 1; i <= N; i++) {
    adj[i].sort((a, b) => a - b);
  }
  
  let S = parseInt(lines[M + 1]);
  let visited = Array(N + 1).fill(false);
  let result = [];
  
  function dfs(u) {
    visited[u] = true;
    result.push(u);
    for (let v of adj[u]) {
      if (!visited[v]) {
        dfs(v);
      }
    }
  }
  
  dfs(S);
  console.log(result.join(' '));
});