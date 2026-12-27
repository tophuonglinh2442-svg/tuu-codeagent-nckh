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
  let inDegree = new Array(N + 1).fill(0);
  
  let lineIdx = 1;
  for (let i = 0; i < M; i++) {
    if (lineIdx < lines.length) {
      let parts = lines[lineIdx].split(/\s+/);
      let u = parseInt(parts[0]);
      let v = parseInt(parts[1]);
      adj[u].push(v);
      inDegree[v]++;
      lineIdx++;
    }
  }
  
  for (let i = 1; i <= N; i++) {
    adj[i].sort((a, b) => a - b);
  }
  
  let queue = [];
  for (let i = 1; i <= N; i++) {
    if (inDegree[i] === 0) {
      queue.push(i);
    }
  }
  
  queue.sort((a, b) => a - b);
  
  let topoResult = [];
  
  while (queue.length > 0) {
    let u = queue.shift();
    topoResult.push(u);
    
    for (let i = 0; i < adj[u].length; i++) {
      let v = adj[u][i];
      inDegree[v]--;
      if (inDegree[v] === 0) {
        queue.push(v);
      }
    }
    
    queue.sort((a, b) => a - b);
  }
  
  if (topoResult.length === N) {
    console.log(topoResult.join(' '));
  } else {
    console.log('-1');
  }
});