import java.util.Objects;

public class TestMain {
    private static int passed = 0;
    private static int failed = 0;

    private static void test(String name, Runnable body) {
        try {
            body.run();
            passed++;
        } catch (Throwable error) {
            failed++;
            System.out.println("FAIL " + name + ": " + error);
        }
    }

    private static void eq(Object expected, Object actual) {
        if (!Objects.equals(expected, actual)) {
            throw new AssertionError("expected=" + expected + ", actual=" + actual);
        }
    }

    public static void main(String[] args) {
        test("coinChange uses unlimited coins", () -> {
            eq(3, Solution.coinChange(new int[]{1, 2, 5}, 11));
            eq(-1, Solution.coinChange(new int[]{2}, 3));
            eq(0, Solution.coinChange(new int[]{1}, 0));
        });

        test("canPartition is a 01 knapsack feasibility check", () -> {
            eq(true, Solution.canPartition(new int[]{1, 5, 11, 5}));
            eq(false, Solution.canPartition(new int[]{1, 2, 3, 5}));
            eq(true, Solution.canPartition(new int[]{1, 1}));
        });

        test("lengthOfLIS finds the longest increasing subsequence", () -> {
            eq(4, Solution.lengthOfLIS(new int[]{10, 9, 2, 5, 3, 7, 101, 18}));
            eq(1, Solution.lengthOfLIS(new int[]{7, 7, 7}));
            eq(0, Solution.lengthOfLIS(new int[]{}));
        });

        test("longestCommonSubsequence handles empty strings", () -> {
            eq(3, Solution.longestCommonSubsequence("abcde", "ace"));
            eq(3, Solution.longestCommonSubsequence("abc", "abc"));
            eq(0, Solution.longestCommonSubsequence("abc", "def"));
            eq(0, Solution.longestCommonSubsequence("", "abc"));
        });

        test("minDistance allows insert, delete and replace", () -> {
            eq(3, Solution.minDistance("horse", "ros"));
            eq(5, Solution.minDistance("intention", "execution"));
            eq(3, Solution.minDistance("abc", ""));
            eq(3, Solution.minDistance("", "abc"));
        });

        test("longestPalindromeSubseq handles length one and two", () -> {
            eq(4, Solution.longestPalindromeSubseq("bbbab"));
            eq(2, Solution.longestPalindromeSubseq("cbbd"));
            eq(1, Solution.longestPalindromeSubseq("a"));
            eq(0, Solution.longestPalindromeSubseq(""));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
