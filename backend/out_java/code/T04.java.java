import java.util.Scanner;
import java.util.Queue;
import java.util.LinkedList;

public class Solution {
    static class TreeNode {
        int val;
        TreeNode left;
        TreeNode right;
        TreeNode(int x) {
            val = x;
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int k = scanner.nextInt();
        String[] parts = new String[k];
        for (int i = 0; i < k; i++) {
            parts[i] = scanner.next();
        }
        int target = scanner.nextInt();
        scanner.close();

        if (k == 0 || parts[0].equals("null")) {
            System.out.println("null");
            return;
        }

        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        int index = 1;

        while (!queue.isEmpty() && index < k) {
            TreeNode current = queue.poll();
            if (!parts[index].equals("null")) {
                current.left = new TreeNode(Integer.parseInt(parts[index]));
                queue.offer(current.left);
            }
            index++;
            if (index < k && !parts[index].equals("null")) {
                current.right = new TreeNode(Integer.parseInt(parts[index]));
                queue.offer(current.right);
            }
            index++;
        }

        TreeNode found = searchBST(root, target);
        if (found == null) {
            System.out.println("null");
        } else {
            StringBuilder sb = new StringBuilder();
            preOrderTraversal(found, sb);
            System.out.println(sb.toString().trim());
        }
    }

    private static TreeNode searchBST(TreeNode root, int val) {
        if (root == null || root.val == val) {
            return root;
        }
        if (val < root.val) {
            return searchBST(root.left, val);
        }
        return searchBST(root.right, val);
    }

    private static void preOrderTraversal(TreeNode node, StringBuilder sb) {
        if (node == null) {
            return;
        }
        sb.append(node.val).append(" ");
        preOrderTraversal(node.left, sb);
        preOrderTraversal(node.right, sb);
    }
}