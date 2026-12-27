const readline = require('readline');

class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

function buildTree(arr) {
    if (!arr || arr.length === 0 || arr[0] === 'null') {
        return null;
    }
    let root = new TreeNode(parseInt(arr[0]));
    let queue = [root];
    let i = 1;
    while (i < arr.length) {
        let curr = queue.shift();
        if (i < arr.length && arr[i] !== 'null') {
            curr.left = new TreeNode(parseInt(arr[i]));
            queue.push(curr.left);
        }
        i++;
        if (i < arr.length && arr[i] !== 'null') {
            curr.right = new TreeNode(parseInt(arr[i]));
            queue.push(curr.right);
        }
        i++;
    }
    return root;
}

function solve() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    let lines = [];
    rl.on('line', (line) => {
        if (line.trim() !== '') {
            lines.push(line.trim());
        }
        if (lines.length === 2) {
            rl.close();
        }
    });

    rl.on('close', () => {
        let K = parseInt(lines[0]);
        let arr = lines[1].split(' ');
        let root = buildTree(arr);
        
        let diameter = 0;
        
        function height(node) {
            if (!node) {
                return 0;
            }
            let leftHeight = height(node.left);
            let rightHeight = height(node.right);
            diameter = Math.max(diameter, leftHeight + rightHeight);
            return Math.max(leftHeight, rightHeight) + 1;
        }
        
        height(root);
        console.log(diameter);
    });
}

solve();