import java.util.Scanner;
import java.util.Queue;
import java.util.LinkedList;
import java.util.List;
import java.util.ArrayList;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int val) {
        this.val = val;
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
        Queue<TreeNode> bfsQueue = new LinkedList<>();
        bfsQueue.offer(root);
        while (!bfsQueue.isEmpty()) {
            int levelSize = bfsQueue.size();
            List<String> levelValues = new ArrayList<>();
            for (int i = 0; i < levelSize; i++) {
                TreeNode currentNode = bfsQueue.poll();
                levelValues.add(String.valueOf(currentNode.val));
                if (currentNode.left != null) {
                    bfsQueue.offer(currentNode.left);
                }
                if (currentNode.right != null) {
                    bfsQueue.offer(currentNode.right);
                }
            }
            System.out.println(String.join(" ", levelValues));
        }
    }
}