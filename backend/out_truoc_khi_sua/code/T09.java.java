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
    private static int count = 0;
    private static int result = -1;

    public static void main(String[] args) throws Exception {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        String line1 = reader.readLine();
        if (line1 == null || line1.trim().isEmpty()) return;
        int n = Integer.parseInt(line1.trim());
        
        String line2 = reader.readLine();
        if (line2 == null) return;
        String[] parts = line2.trim().split("\\s+");
        
        String line3 = reader.readLine();
        if (line3 == null) return;
        int k = Integer.parseInt(line3.trim());
        
        TreeNode root = buildTree(parts);
        count = 0;
        result = -1;
        inorder(root, k);
        System.out.println(result);
    }

    private static TreeNode buildTree(String[] parts) {
        if (parts.length == 0 || parts[0].equals("null")) {
            return null;
        }
        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        int i = 1;
        while (!queue.isEmpty() && i < parts.length) {
            TreeNode current = queue.poll();
            if (!parts[i].equals("null")) {
                current.left = new TreeNode(Integer.parseInt(parts[i]));
                queue.add(current.left);
            }
            i++;
            if (i < parts.length && !parts[i].equals("null")) {
                current.right = new TreeNode(Integer.parseInt(parts[i]));
                queue.add(current.right);
            }
            i++;
        }
        return root;
    }

    private static void inorder(TreeNode node, int k) {
        if (node == null) {
            return;
        }
        inorder(node.left, k);
        count++;
        if (count == k) {
            result = node.val;
            return;
        }
        inorder(node.right, k);
    }
}