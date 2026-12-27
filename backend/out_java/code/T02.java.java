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

public class Solution {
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
        scanner.close();
        
        if (k == 0 || parts[0].equals("null")) {
            System.out.println(0);
            return;
        }
        
        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        
        int i = 1;
        while (!queue.isEmpty() && i < k) {
            TreeNode curr = queue.poll();
            
            if (i < k && !parts[i].equals("null")) {
                curr.left = new TreeNode(Integer.parseInt(parts[i]));
                queue.add(curr.left);
            }
            i++;
            
            if (i < k && !parts[i].equals("null")) {
                curr.right = new TreeNode(Integer.parseInt(parts[i]));
                queue.add(curr.right);
            }
            i++;
        }
        
        int maxDepth = getDepth(root);
        System.out.println(maxDepth);
    }
    
    private static int getDepth(TreeNode node) {
        if (node == null) {
            return 0;
        }
        int leftDepth = getDepth(node.left);
        int rightDepth = getDepth(node.right);
        return Math.max(leftDepth, rightDepth) + 1;
    }
}