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
  let inDegree = Array(N + 1).fill(0);
  
  for (let i = 1; i <= M; i++) {
    if (i >= lines.length) break;
    let parts = lines[i].split(/\s+/);
    let u = parseInt(parts[0]);
    let v = parseInt(parts[1]);
    adj[u].push(v);
    inDegree[v]++;
  }
  
  let queue = [];
  for (let i = 1; i <= N; i++) {
    if (inDegree[i] === 0) {
      queue.push(i);
    }
  }
  
  let count = 0;
  let head = 0;
  
  while (head < queue.length) {
    let u = queue[head];
    head++;
    count++;
    
    for (let i = 0; i < adj[u].length; i++) {
      let v = adj[u][i];
      inDegree[v]--;
      if (inDegree[v] === 0) {
        queue.push(v);
      }
    }
  }
  
  if (count === N) {
    console.log('YES');
  } else {
    console.log('NO');
  }
});