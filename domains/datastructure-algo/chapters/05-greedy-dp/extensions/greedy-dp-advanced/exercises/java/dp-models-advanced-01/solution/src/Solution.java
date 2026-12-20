import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Solution {
    public static class TreeNode {
        int val;
        TreeNode left;
        TreeNode right;

        TreeNode() {
        }

        TreeNode(int val) {
            this.val = val;
        }

        TreeNode(int val, TreeNode left, TreeNode right) {
            this.val = val;
            this.left = left;
            this.right = right;
        }
    }

    public static int robIII(TreeNode root) {
        int[] result = rob(root);
        return Math.max(result[0], result[1]);
    }

    private static int[] rob(TreeNode node) {
        if (node == null) {
            return new int[]{0, 0};
        }
        int[] left = rob(node.left);
        int[] right = rob(node.right);
        int pick = node.val + left[1] + right[1];
        int skip = Math.max(left[0], left[1]) + Math.max(right[0], right[1]);
        return new int[]{pick, skip};
    }

    public static int maxProfitTwoTransactions(int[] prices) {
        if (prices == null || prices.length == 0) {
            return 0;
        }
        int buy1 = -prices[0];
        int sell1 = 0;
        int buy2 = -prices[0];
        int sell2 = 0;
        for (int i = 1; i < prices.length; i++) {
            buy1 = Math.max(buy1, -prices[i]);
            sell1 = Math.max(sell1, buy1 + prices[i]);
            buy2 = Math.max(buy2, sell1 - prices[i]);
            sell2 = Math.max(sell2, buy2 + prices[i]);
        }
        return sell2;
    }

    public static boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dictionary = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int end = 1; end <= s.length(); end++) {
            for (int start = 0; start < end; start++) {
                if (dp[start] && dictionary.contains(s.substring(start, end))) {
                    dp[end] = true;
                    break;
                }
            }
        }
        return dp[s.length()];
    }

    public static int calculateMinimumHP(int[][] dungeon) {
        if (dungeon == null || dungeon.length == 0 || dungeon[0].length == 0) {
            return 1;
        }
        int rows = dungeon.length;
        int columns = dungeon[0].length;
        int[][] dp = new int[rows][columns];
        for (int row = rows - 1; row >= 0; row--) {
            for (int column = columns - 1; column >= 0; column--) {
                if (row == rows - 1 && column == columns - 1) {
                    dp[row][column] = Math.max(1, 1 - dungeon[row][column]);
                    continue;
                }
                int right = column + 1 < columns ? dp[row][column + 1] : Integer.MAX_VALUE;
                int down = row + 1 < rows ? dp[row + 1][column] : Integer.MAX_VALUE;
                dp[row][column] = Math.max(1, Math.min(right, down) - dungeon[row][column]);
            }
        }
        return dp[0][0];
    }
}
