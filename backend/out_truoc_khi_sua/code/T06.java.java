import java.util.Scanner;
import java.util.LinkedList;
import java.util.Queue;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int val) {
        this.val = val;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int k = scanner.nextInt();
        String[] parts = new String[k];
        for (int i = 0; i < k; i++) {
            parts[i] = scanner.next();
        }
        scanner.close();
        if (k == 0 || parts[0].equals("null")) {
            System.out.println("YES");
            return;
        }
        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        int index = 1;
        while (!queue.isEmpty() && index < k) {
            TreeNode current = queue.poll();
            if (!parts[index].equals("null")) {
                current.left = new TreeNode(Integer.parseInt(parts[index]));
                queue.add(current.left);
            }
            index++;
            if (index < k && !parts[index].equals("null")) {
                current.right = new TreeNode(Integer.parseInt(parts[index]));
                queue.add(current.right);
            }
            index++;
        }
        boolean isValid = validate(root, null, null);
        if (isValid) {
            System.out.println("YES");
        } else {
            System.out.println("NO");
        }
    }

    private static boolean validate(TreeNode node, Integer min, Integer max) {
        if (node == null) {
            return true;
        }
        if (min != null && node.val <= min) {
            return false;
        }
        if (max != null && node.val >= max) {
            return false;
        }
        return validate(node.left, min, node.val) && validate(node.right, node.val, max);
    }
}