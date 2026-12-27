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
    if (i < lines.length) {
      let edge = lines[i].split(/\s+/);
      let u = parseInt(edge[0]);
      let v = parseInt(edge[1]);
      adj[u].push(v);
      adj[v].push(u);
    }
  }
  
  let visited = Array(N + 1).fill(false);
  let hasCycle = false;
  
  function dfs(u, p) {
    visited[u] = true;
    for (let v of adj[u]) {
      if (v === p) continue;
      if (visited[v]) {
        hasCycle = true;
        return;
      }
      dfs(v, u);
      if (hasCycle) return;
    }
  }
  
  for (let i = 1; i <= N; i++) {
    if (!visited[i]) {
      dfs(i, -1);
      if (hasCycle) break;
    }
  }
  
  if (hasCycle) {
    console.log('YES');
  } else {
    console.log('NO');
  }
});