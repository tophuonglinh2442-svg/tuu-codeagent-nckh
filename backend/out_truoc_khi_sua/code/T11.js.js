const readline = require('readline');

class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
  }
}

function serialize(root) {
  const res = [];
  function helper(node) {
    if (!node) {
      res.push('null');
      return;
    }
    res.push(node.val);
    helper(node.left);
    helper(node.right);
  }
  helper(root);
  return res.join(' ');
}

function deserialize(data) {
  const list = data.split(' ');
  let index = 0;
  function helper() {
    if (index >= list.length || list[index] === 'null') {
      index++;
      return null;
    }
    const node = new TreeNode(Number(list[index]));
    index++;
    node.left = helper();
    node.right = helper();
    return node;
  }
  return helper();
}

function treeToLevelOrder(root) {
  if (!root) return [];
  const res = [];
  const queue = [root];
  while (queue.length > 0) {
    const node = queue.shift();
    if (node) {
      res.push(node.val);
      queue.push(node.left);
      queue.push(node.right);
    } else {
      res.push('null');
    }
  }
  while (res.length > 0 && res[res.length - 1] === 'null') {
    res.pop();
  }
  return res;
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let kInput = '';
let arrInput = '';

rl.question('', (kStr) => {
  kInput = kStr;
  rl.question('', (arrStr) => {
    arrInput = arrStr;
    rl.close();
    
    const k = parseInt(kInput.trim(), 10);
    if (k === 0 || !arrInput.trim()) {
      console.log('');
      return;
    }
    
    const parts = arrInput.trim().split(/\s+/);
    const root = deserializeParts(parts);
    const serialized = serialize(root);
    const deserializedRoot = deserialize(serialized);
    const resultArr = treeToLevelOrder(deserializedRoot);
    
    console.log(resultArr.join(' '));
  });
});

function deserializeParts(parts) {
  if (parts.length === 0 || parts[0] === 'null') return null;
  const root = new TreeNode(Number(parts[0]));
  const queue = [root];
  let i = 1;
  while (queue.length > 0 && i < parts.length) {
    const curr = queue.shift();
    if (parts[i] !== 'null') {
      curr.left = new TreeNode(Number(parts[i]));
      queue.push(curr.left);
    }
    i++;
    if (i < parts.length && parts[i] !== 'null') {
      curr.right = new TreeNode(Number(parts[i]));
      queue.push(curr.right);
    }
    i++;
  }
  return root;
}