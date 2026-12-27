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
  
  let lineIdx = 0;
  let [N, M] = lines[lineIdx++].split(' ').map(Number);
  
  let edges = [];
  for (let i = 0; i < M; i++) {
    let [u, v, w] = lines[lineIdx++].split(' ').map(Number);
    edges.push({ u, v, w });
  }
  
  let [S, T, K] = lines[lineIdx++].split(' ').map(Number);
  
  const INF = Number.MAX_SAFE_INTEGER;
  let dp = Array.from({ length: K + 1 }, () => Array(N + 1).fill(INF));
  
  dp[0][S] = 0;
  
  for (let k = 1; k <= K; k++) {
    for (let i = 1; i <= N; i++) {
      dp[k][i] = dp[k - 1][i];
    }
    for (let edge of edges) {
      let u = edge.u;
      let v = edge.v;
      let w = edge.w;
      if (dp[k - 1][u] !== INF) {
        if (dp[k - 1][u] + w < dp[k][v]) {
          dp[k][v] = dp[k - 1][u] + w;
        }
      }
    }
  }
  
  let ans = INF;
  for (let k = 0; k <= K; k++) {
    if (dp[k][T] < ans) {
      ans = dp[k][T];
    }
  }
  
  if (ans === INF) {
    console.log(-1);
  } else {
    console.log(ans);
  }
});