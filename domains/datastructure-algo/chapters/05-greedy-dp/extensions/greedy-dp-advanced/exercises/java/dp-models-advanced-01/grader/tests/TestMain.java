import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Objects;
import java.util.Queue;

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

    private static Solution.TreeNode build(Integer... values) {
        if (values.length == 0 || values[0] == null) {
            return null;
        }
        Solution.TreeNode root = new Solution.TreeNode(values[0]);
        Queue<Solution.TreeNode> queue = new ArrayDeque<>();
        queue.offer(root);
        int index = 1;
        while (!queue.isEmpty() && index < values.length) {
            Solution.TreeNode node = queue.poll();
            if (index < values.length && values[index] != null) {
                node.left = new Solution.TreeNode(values[index]);
                queue.offer(node.left);
            }
            index++;
            if (index < values.length && values[index] != null) {
                node.right = new Solution.TreeNode(values[index]);
                queue.offer(node.right);
            }
            index++;
        }
        return root;
    }

    public static void main(String[] args) {
        test("robIII uses take/skip states on the tree", () -> {
            eq(7, Solution.robIII(build(3, 2, 3, null, 3, null, 1)));
            eq(9, Solution.robIII(build(3, 4, 5, 1, 3, null, 1)));
            eq(0, Solution.robIII(null));
        });

        test("maxProfitTwoTransactions allows one or two trades", () -> {
            eq(6, Solution.maxProfitTwoTransactions(new int[]{3, 3, 5, 0, 0, 3, 1, 4}));
            eq(4, Solution.maxProfitTwoTransactions(new int[]{1, 2, 3, 4, 5}));
            eq(0, Solution.maxProfitTwoTransactions(new int[]{7, 6, 4, 3, 1}));
            eq(0, Solution.maxProfitTwoTransactions(new int[]{}));
        });

        test("wordBreak reuses dictionary words", () -> {
            eq(true, Solution.wordBreak("leetcode", Arrays.asList("leet", "code")));
            eq(true, Solution.wordBreak("applepenapple", Arrays.asList("apple", "pen")));
            eq(false, Solution.wordBreak("catsandog", Arrays.asList("cats", "dog", "sand", "and", "cat")));
            eq(true, Solution.wordBreak("", Arrays.asList("a")));
        });

        test("calculateMinimumHP works backward from the destination", () -> {
            eq(7, Solution.calculateMinimumHP(new int[][]{{-2, -3, 3}, {-5, -10, 1}, {10, 30, -5}}));
            eq(1, Solution.calculateMinimumHP(new int[][]{{0}}));
            eq(6, Solution.calculateMinimumHP(new int[][]{{-5}}));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
