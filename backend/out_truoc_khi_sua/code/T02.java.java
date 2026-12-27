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
    public static void main(String[] args) throws Exception {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        String lineK = reader.readLine();
        if (lineK == null || lineK.trim().isEmpty()) {
            return;
        }
        int k = Integer.parseInt(lineK.trim());
        if (k == 0) {
            System.out.println(0);
            return;
        }
        String lineValues = reader.readLine();
        String[] parts = lineValues.trim().split("\\s+");
        TreeNode root = buildTree(parts);
        int depth = maxDepth(root);
        System.out.println(depth);
    }

    private static TreeNode buildTree(String[] parts) {
        if (parts.length == 0 || parts[0].equals("null")) {
            return null;
        }
        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        int index = 1;
        while (!queue.isEmpty() && index < parts.length) {
            TreeNode current = queue.poll();
            if (!parts[index].equals("null")) {
                current.left = new TreeNode(Integer.parseInt(parts[index]));
                queue.offer(current.left);
            }
            index++;
            if (index < parts.length && !parts[index].equals("null")) {
                current.right = new TreeNode(Integer.parseInt(parts[index]));
                queue.offer(current.right);
            }
            index++;
        }
        return root;
    }

    private static int maxDepth(TreeNode root) {
        if (root == null) {
            return 0;
        }
        int leftDepth = maxDepth(root.left);
        int rightDepth = maxDepth(root.right);
        return Math.max(leftDepth, rightDepth) + 1;
    }
}