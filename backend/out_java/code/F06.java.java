import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextLine()) {
            return;
        }
        String s = scanner.nextLine();
        if (!scanner.hasNextLine()) {
            return;
        }
        String t = scanner.nextLine();
        scanner.close();
        
        if (s.length() != t.length()) {
            System.out.println("NO");
            return;
        }
        
        int[] count = new int[256];
        for (int i = 0; i < s.length(); i++) {
            count[s.charAt(i)]++;
            count[t.charAt(i)]--;
        }
        
        boolean isAnagram = true;
        for (int i = 0; i < 256; i++) {
            if (count[i] != 0) {
                isAnagram = false;
                break;
            }
        }
        
        if (isAnagram) {
            System.out.println("YES");
        } else {
            System.out.println("NO");
        }
    }
}