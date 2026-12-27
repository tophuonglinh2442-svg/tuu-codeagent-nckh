import java.util.Scanner;
import java.util.Queue;
import java.util.LinkedList;
import java.util.List;
import java.util.ArrayList;
import java.util.Arrays;

public class Main {
    static class TreeNode {
        int val;
        TreeNode left;
        TreeNode right;
        TreeNode(int val) {
            this.val = val;
        }
    }

    static class Codec {
        public String serialize(TreeNode root) {
            StringBuilder sb = new StringBuilder();
            buildString(root, sb);
            return sb.toString();
        }

        private void buildString(TreeNode node, StringBuilder sb) {
            if (node == null) {
                sb.append("#,");
                return;
            }
            sb.append(node.val).append(",");
            buildString(node.left, sb);
            buildString(node.right, sb);
        }

        public TreeNode deserialize(String data) {
            Queue<String> nodes = new LinkedList<>(Arrays.asList(data.split(",")));
            return buildTree(nodes);
        }

        private TreeNode buildTree(Queue<String> nodes) {
            String val = nodes.poll();
            if (val == null || val.equals("#")) {
                return null;
            }
            TreeNode node = new TreeNode(Integer.parseInt(val));
            node.left = buildTree(nodes);
            node.right = buildTree(nodes);
            return node;
        }
    }

    private static TreeNode buildFromLevelOrder(String[] tokens) {
        if (tokens.length == 0 || tokens[0].equals("null")) {
            return null;
        }
        TreeNode root = new TreeNode(Integer.parseInt(tokens[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        int i = 1;
        while (!queue.isEmpty() && i < tokens.length) {
            TreeNode curr = queue.poll();
            if (i < tokens.length && !tokens[i].equals("null")) {
                curr.left = new TreeNode(Integer.parseInt(tokens[i]));
                queue.offer(curr.left);
            }
            i++;
            if (i < tokens.length && !tokens[i].equals("null")) {
                curr.right = new TreeNode(Integer.parseInt(tokens[i]));
                queue.offer(curr.right);
            }
            i++;
        }
        return root;
    }

    private static void printLevelOrder(TreeNode root) {
        if (root == null) {
            return;
        }
        List<String> result = new ArrayList<>();
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        while (!queue.isEmpty()) {
            TreeNode curr = queue.poll();
            if (curr != null) {
                result.add(String.valueOf(curr.val));
                queue.offer(curr.left);
                queue.offer(curr.right);
            } else {
                result.add("null");
            }
        }
        int lastIndex = result.size() - 1;
        while (lastIndex >= 0 && result.get(lastIndex).equals("null")) {
            lastIndex--;
        }
        StringBuilder output = new StringBuilder();
        for (int i = 0; i <= lastIndex; i++) {
            output.append(result.get(i));
            if (i < lastIndex) {
                output.append(" ");
            }
        }
        System.out.println(output.toString());
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) {
            return;
        }
        int k = scanner.nextInt();
        if (k == 0) {
            return;
        }
        String[] tokens = new String[k];
        for (int i = 0; i < k; i++) {
            tokens[i] = scanner.next();
        }
        TreeNode root = buildFromLevelOrder(tokens);
        Codec codec = new Codec();
        String serialized = codec.serialize(root);
        TreeNode deserializedRoot = codec.deserialize(serialized);
        printLevelOrder(deserializedRoot);
    }
}