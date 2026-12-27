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
  
  let index = 0;
  let firstLine = lines[index++].split(/\s+/);
  let N = parseInt(firstLine[0]);
  let M = parseInt(firstLine[1]);
  
  let adj = Array.from({ length: N + 1 }, () => []);
  
  for (let i = 0; i < M; i++) {
    let edge = lines[index++].split(/\s+/);
    let u = parseInt(edge[0]);
    let v = parseInt(edge[1]);
    adj[u].push(v);
    adj[v].push(u);
  }
  
  let lastLine = lines[index++].split(/\s+/);
  let A = parseInt(lastLine[0]);
  let B = parseInt(lastLine[1]);
  
  let dist = {};
  let queue = [A];
  
  dist[A] = 0;
  
  let head = 0;
  while (head < queue.length) {
    let u = queue[head++];
    
    if (u === B) {
      break;
    }
    
    for (let v of adj[u]) {
      if (dist[v] === undefined) {
        dist[v] = dist[u] + 1;
        queue.push(v);
      }
    }
  }
  
  if (dist[B] !== undefined) {
    console.log(dist[B]);
  } else {
    console.log(-1);
  }
});