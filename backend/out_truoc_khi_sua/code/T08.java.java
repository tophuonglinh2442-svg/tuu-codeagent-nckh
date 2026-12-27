import java.util.Scanner;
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
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) {
            return;
        }
        int k = scanner.nextInt();
        String[] parts = new String[k];
        for (int i = 0; i < k; i++) {
            parts[i] = scanner.next();
        }
        int pVal = scanner.nextInt();
        int qVal = scanner.nextInt();
        scanner.close();

        TreeNode root = buildTree(parts);
        TreeNode p = findNode(root, pVal);
        TreeNode q = findNode(root, qVal);

        TreeNode lca = lowestCommonAncestor(root, p, q);
        if (lca != null) {
            System.out.println(lca.val);
        }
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

    private static TreeNode findNode(TreeNode root, int val) {
        if (root == null) {
            return null;
        }
        if (root.val == val) {
            return root;
        }
        TreeNode left = findNode(root.left, val);
        if (left != null) {
            return left;
        }
        return findNode(root.right, val);
    }

    private static TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null) {
            return null;
        }
        if (root == p || root == q) {
            return root;
        }
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) {
            return root;
        }
        if (left != null) {
            return left;
        }
        return right;
    }
}