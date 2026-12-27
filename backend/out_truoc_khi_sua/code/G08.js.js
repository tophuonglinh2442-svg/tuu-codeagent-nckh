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
  
  const [n, m] = lines[0].split(/\s+/).map(Number);
  let edges = [];
  
  for (let i = 1; i <= m; i++) {
    if (i < lines.length) {
      const [u, v, w] = lines[i].split(/\s+/).map(Number);
      edges.push({ u, v, w });
    }
  }
  
  edges.sort((a, b) => a.w - b.w);
  
  let parent = new Array(n + 1);
  for (let i = 1; i <= n; i++) {
    parent[i] = i;
  }
  
  function find(i) {
    let root = i;
    while (root !== parent[root]) {
      root = parent[root];
    }
    let curr = i;
    while (curr !== root) {
      let nxt = parent[curr];
      parent[curr] = root;
      curr = nxt;
    }
    return root;
  }
  
  function union(i, j) {
    let rootI = find(i);
    let rootJ = find(j);
    if (rootI !== rootJ) {
      parent[rootI] = rootJ;
      return true;
    }
    return false;
  }
  
  let totalWeight = 0;
  let edgeCount = 0;
  
  for (let i = 0; i < edges.length; i++) {
    let edge = edges[i];
    if (union(edge.u, edge.v)) {
      totalWeight += edge.w;
      edgeCount++;
      if (edgeCount === n - 1) {
        break;
      }
    }
  }
  
  console.log(totalWeight);
});