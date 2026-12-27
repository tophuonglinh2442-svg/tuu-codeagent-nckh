import java.util.Scanner;
import java.util.Queue;
import java.util.LinkedList;
import java.util.ArrayDeque;
import java.util.Deque;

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
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) {
            return;
        }
        int n = sc.nextInt();
        String[] tokens = new String[n];
        for (int i = 0; i < n; i++) {
            tokens[i] = sc.next();
        }
        int k = sc.nextInt();
        if (n == 0 || tokens[0].equals("null")) {
            return;
        }
        TreeNode root = new TreeNode(Integer.parseInt(tokens[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        int idx = 1;
        while (!queue.isEmpty() && idx < n) {
            TreeNode curr = queue.poll();
            if (idx < n && !tokens[idx].equals("null")) {
                curr.left = new TreeNode(Integer.parseInt(tokens[idx]));
                queue.offer(curr.left);
            }
            idx++;
            if (idx < n && !tokens[idx].equals("null")) {
                curr.right = new TreeNode(Integer.parseInt(tokens[idx]));
                queue.offer(curr.right);
            }
            idx++;
        }
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode curr = root;
        int result = -1;
        while (curr != null || !stack.isEmpty()) {
            while (curr != null) {
                stack.push(curr);
                curr = curr.left;
            }
            curr = stack.pop();
            k--;
            if (k == 0) {
                result = curr.val;
                break;
            }
            curr = curr.right;
        }
        System.out.println(result);
    }
}