import java.util.Scanner;
import java.util.Queue;
import java.util.LinkedList;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode(int val) {
        this.val = val;
    }
}

public class Main {
    public static TreeNode lowestCommonAncestor(TreeNode root, int p, int q) {
        if (root == null || root.val == p || root.val == q) {
            return root;
        }
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) {
            return root;
        }
        return left != null ? left : right;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) {
            return;
        }
        int k = scanner.nextInt();
        String[] tokens = new String[k];
        for (int i = 0; i < k; i++) {
            tokens[i] = scanner.next();
        }
        int p = scanner.nextInt();
        int q = scanner.nextInt();
        if (k == 0 || tokens[0].equals("null")) {
            return;
        }
        TreeNode root = new TreeNode(Integer.parseInt(tokens[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        int index = 1;
        while (!queue.isEmpty() && index < k) {
            TreeNode current = queue.poll();
            if (index < k) {
                if (!tokens[index].equals("null")) {
                    current.left = new TreeNode(Integer.parseInt(tokens[index]));
                    queue.offer(current.left);
                }
                index++;
            }
            if (index < k) {
                if (!tokens[index].equals("null")) {
                    current.right = new TreeNode(Integer.parseInt(tokens[index]));
                    queue.offer(current.right);
                }
                index++;
            }
        }
        TreeNode lca = lowestCommonAncestor(root, p, q);
        if (lca != null) {
            System.out.println(lca.val);
        }
    }
}