const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let lines = [];

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (trimmed.length > 0) {
    lines.push(trimmed);
  }
});

rl.on('close', () => {
  if (lines.length === 0) return;
  const tokens = lines.join(' ').split(/\s+/);
  let ptr = 0;
  const n = parseInt(tokens[ptr++], 10);
  const m = parseInt(tokens[ptr++], 10);
  const adj = Array.from({ length: n + 1 }, () => []);
  for (let i = 0; i < m; i++) {
    const u = parseInt(tokens[ptr++], 10);
    const v = parseInt(tokens[ptr++], 10);
    adj[u].push(v);
    adj[v].push(u);
  }
  const visited = new Array(n + 1).fill(false);
  let count = 0;
  for (let i = 1; i <= n; i++) {
    if (!visited[i]) {
      count++;
      const queue = [i];
      visited[i] = true;
      let head = 0;
      while (head < queue.length) {
        const u = queue[head++];
        for (const v of adj[u]) {
          if (!visited[v]) {
            visited[v] = true;
            queue.push(v);
          }
        }
      }
    }
  }
  console.log(count);
});