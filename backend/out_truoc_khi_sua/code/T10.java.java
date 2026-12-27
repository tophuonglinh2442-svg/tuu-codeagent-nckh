import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.LinkedList;
import java.util.Queue;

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
        String line1 = reader.readLine();
        if (line1 == null || line1.trim().isEmpty()) return;
        int k = Integer.parseInt(line1.trim());
        String line2 = reader.readLine();
        if (line2 == null || line2.trim().isEmpty()) return;
        String[] parts = line2.trim().split("\\s+");
        TreeNode root = buildTree(parts);
        maxSum = Integer.MIN_VALUE;
        maxPathSum(root);
        System.out.println(maxSum);
    }

    private static TreeNode buildTree(String[] parts) {
        if (parts.length == 0 || parts[0].equals("null")) {
            return null;
        }
        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        int index = 1;
        while (!queue.isEmpty() && index < parts.length) {
            TreeNode current = queue.poll();
            if (!parts[index].equals("null")) {
                current.left = new TreeNode(Integer.parseInt(parts[index]));
                queue.add(current.left);
            }
            index++;
            if (index < parts.length && !parts[index].equals("null")) {
                current.right = new TreeNode(Integer.parseInt(parts[index]));
                queue.add(current.right);
            }
            index++;
        }
        return root;
    }

    private static int maxPathSum(TreeNode node) {
        if (node == null) {
            return 0;
        }
        int leftMax = Math.max(0, maxPathSum(node.left));
        int rightMax = Math.max(0, maxPathSum(node.right));
        int currentPathSum = node.val + leftMax + rightMax;
        maxSum = Math.max(maxSum, currentPathSum);
        return node.val + Math.max(leftMax, rightMax);
    }
}