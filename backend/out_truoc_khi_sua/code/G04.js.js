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
  
  let adj = {};
  for (let i = 1; i <= N; i++) {
    adj[i] = [];
  }
  
  for (let i = 1; i <= M; i++) {
    let parts = lines[i].split(/\s+/);
    let u = parseInt(parts[0]);
    let v = parseInt(parts[1]);
    adj[u].push(v);
    adj[v].push(u);
  }
  
  let lastLine = lines[lines.length - 1].split(/\s+/);
  let A = parseInt(lastLine[0]);
  let B = parseInt(lastLine[1]);
  
  let visited = {};
  let queue = [A];
  visited[A] = true;
  let found = false;
  
  while (queue.length > 0) {
    let u = queue.shift();
    if (u === B) {
      found = true;
      break;
    }
    for (let v of adj[u]) {
      if (!visited[v]) {
        visited[v] = true;
        queue.push(v);
      }
    }
  }
  
  if (found) {
    console.log("YES");
  } else {
    console.log("NO");
  }
});