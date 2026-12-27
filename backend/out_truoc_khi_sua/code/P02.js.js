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
  let n = parseInt(firstLine[0]);
  let m = parseInt(firstLine[1]);
  let s = parseInt(firstLine[2]);
  let t = parseInt(firstLine[3]);
  
  let adj = Array.from({ length: n + 1 }, () => []);
  
  for (let i = 1; i <= m; i++) {
    if (i < lines.length) {
      let parts = lines[i].split(/\s+/);
      let u = parseInt(parts[0]);
      let v = parseInt(parts[1]);
      adj[u].push(v);
      adj[v].push(u);
    }
  }
  
  let dist = {};
  let queue = [];
  
  queue.push(s);
  dist[s] = 0;
  
  let found = false;
  
  while (queue.length > 0) {
    let u = queue.shift();
    
    if (u === t) {
      found = true;
      break;
    }
    
    for (let v of adj[u]) {
      if (dist[v] === undefined) {
        dist[v] = dist[u] + 1;
        queue.push(v);
      }
    }
  }
  
  if (found) {
    console.log(dist[t]);
  } else {
    console.log(-1);
  }
});