import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;
import java.util.Queue;
import java.util.StringTokenizer;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int x) {
        val = x;
    }
}

public class Solution {
    public static void main(String[] args) throws Exception {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        String line1 = reader.readLine();
        if (line1 == null || line1.trim().isEmpty()) return;
        int k = Integer.parseInt(line1.trim());
        
        String line2 = reader.readLine();
        String[] parts = line2.trim().split("\\s+");
        
        int line3 = reader.readLine();
        int val = Integer.parseInt(line3.trim());
        
        TreeNode root = buildTree(parts);
        root = insertIntoBST(root, val);
        
        List<String> result = levelOrderTraversal(root);
        System.out.println(String.join(" ", result));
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
            TreeNode curr = queue.poll();
            if (!parts[i].equals("null")) {
                curr.left = new TreeNode(Integer.parseInt(parts[i]));
                queue.add(curr.left);
            }
            i++;
            if (i < parts.length && !parts[i].equals("null")) {
                curr.right = new TreeNode(Integer.parseInt(parts[i]));
                queue.add(curr.right);
            }
            i++;
        }
        return root;
    }
    
    public static TreeNode insertIntoBST(TreeNode root, int val) {
        if (root == null) {
            return new TreeNode(val);
        }
        if (val < root.val) {
            root.left = insertIntoBST(root.left, val);
        } else {
            root.right = insertIntoBST(root.right, val);
        }
        return root;
    }
    
    private static List<String> levelOrderTraversal(TreeNode root) {
        List<String> res = new ArrayList<>();
        if (root == null) {
            return res;
        }
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        while (!queue.isEmpty()) {
            TreeNode curr = queue.poll();
            if (curr != null) {
                res.add(String.valueOf(curr.val));
                queue.add(curr.left);
                queue.add(curr.right);
            } else {
                res.add("null");
            }
        }
        while (res.size() > 0 && res.get(res.size() - 1).equals("null")) {
            res.remove(res.size() - 1);
        }
        return res;
    }
}