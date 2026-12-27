import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.StringTokenizer;
import java.util.Queue;
import java.util.LinkedList;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int x) {
        val = x;
    }
}

public class Main {
    private static int maxSum;

    public static void main(String[] args) throws Exception {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        String line = reader.readLine();
        if (line == null || line.trim().isEmpty()) return;
        int k = Integer.parseInt(line.trim());
        
        line = reader.readLine();
        if (line == null || line.trim().isEmpty()) return;
        StringTokenizer tokenizer = new StringTokenizer(line);
        
        String[] parts = new String[k];
        for (int i = 0; i < k; i++) {
            parts[i] = tokenizer.nextToken();
        }
        
        TreeNode root = buildTree(parts);
        maxSum = Integer.MIN_VALUE;
        maxPathGain(root);
        System.out.println(maxSum);
    }

    private static TreeNode buildTree(String[] parts) {
        if (parts.length == 0 || parts[0].equals("null")) {
            return null;
        }
        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        int i = 1;
        while (!queue.isEmpty() && i < parts.length) {
            TreeNode curr = queue.poll();
            if (!parts[i].equals("null")) {
                curr.left = new TreeNode(Integer.parseInt(parts[i]));
                queue.offer(curr.left);
            }
            i++;
            if (i < parts.length && !parts[i].equals("null")) {
                curr.right = new TreeNode(Integer.parseInt(parts[i]));
                queue.offer(curr.right);
            }
            i++;
        }
        return root;
    }

    private static int maxPathGain(TreeNode node) {
        if (node == null) {
            return 0;
        }
        int leftGain = Math.max(0, maxPathGain(node.left));
        int rightGain = Math.max(0, maxPathGain(node.right));
        int currentPathSum = node.val + leftGain + rightGain;
        maxSum = Math.max(maxSum, currentPathSum);
        return node.val + Math.max(leftGain, rightGain);
    }
}