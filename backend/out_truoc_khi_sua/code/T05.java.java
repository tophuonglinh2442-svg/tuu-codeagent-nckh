import java.util.LinkedList;
import java.util.Queue;
import java.util.Scanner;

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
            return;
        }
        
        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        int index = 1;
        
        while (!queue.isEmpty() && index < k) {
            TreeNode current = queue.poll();
            
            if (index < k && !parts[index].equals("null")) {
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
        
        Queue<TreeNode> bfsQueue = new LinkedList<>();
        bfsQueue.offer(root);
        
        while (!bfsQueue.isEmpty()) {
            int levelSize = bfsQueue.size();
            StringBuilder sb = new StringBuilder();
            
            for (int i = 0; i < levelSize; i++) {
                TreeNode node = bfsQueue.poll();
                sb.append(node.val).append(" ");
                
                if (node.left != null) {
                    bfsQueue.offer(node.left);
                }
                if (node.right != null) {
                    bfsQueue.offer(node.right);
                }
            }
            
            System.out.println(sb.toString().trim());
        }
    }
}