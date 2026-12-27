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
  
  let firstLine = lines[0].split(' ');
  let N = parseInt(firstLine[0]);
  let M = parseInt(firstLine[1]);
  
  let adj = {};
  for (let i = 1; i <= N; i++) {
    adj[i] = [];
  }
  
  for (let i = 1; i <= M; i++) {
    let parts = lines[i].split(' ');
    let u = parseInt(parts[0]);
    let v = parseInt(parts[1]);
    adj[u].push(v);
    adj[v].push(u);
  }
  
  for (let i = 1; i <= N; i++) {
    adj[i].sort((a, b) => a - b);
  }
  
  let S = parseInt(lines[M + 1]);
  
  let visited = new Array(N + 1).fill(false);
  let queue = [];
  let result = [];
  
  queue.push(S);
  visited[S] = true;
  
  let head = 0;
  while (head < queue.length) {
    let u = queue[head];
    head++;
    result.push(u);
    
    for (let i = 0; i < adj[u].length; i++) {
      let v = adj[u][i];
      if (!visited[v]) {
        visited[v] = true;
        queue.push(v);
      }
    }
  }
  
  console.log(result.join(' '));
});