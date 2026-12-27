const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let inputLines = [];

rl.on('line', (line) => {
  if (line.trim() !== '') {
    inputLines.push(line.trim());
  }
});

rl.on('close', () => {
  if (inputLines.length === 0) return;

  const [n, m] = inputLines[0].split(' ').map(Number);
  const adj = Array.from({ length: n + 1 }, () => []);

  for (let i = 1; i <= m; i++) {
    const [u, v] = inputLines[i].split(' ').map(Number);
    adj[u].push(v);
    adj[v].push(u);
  }

  let timer = 0;
  const tin = new Array(n + 1).fill(-1);
  const low = new Array(n + 1).fill(-1);
  const bridges = [];

  function dfs(v, p = -1) {
    tin[v] = low[v] = ++timer;
    
    for (let to of adj[v]) {
      if (to === p) continue;
      if (tin[to] !== -1) {
        low[v] = Math.min(low[v], tin[to]);
      } else {
        dfs(to, v);
        low[v] = Math.min(low[v], low[to]);
        if (low[to] > tin[v]) {
          let u = Math.min(v, to);
          let w = Math.max(v, to);
          bridges.push([u, w]);
        }
      }
    }
  }

  for (let i = 1; i <= n; i++) {
    if (tin[i] === -1) {
      dfs(i);
    }
  }

  bridges.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0] - b[0];
    }
    return a[1] - b[1];
  });

  console.log(bridges.length);
  for (let bridge of bridges) {
    console.log(`${bridge[0]} ${bridge[1]}`);
  }
});