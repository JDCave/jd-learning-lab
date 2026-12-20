import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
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

    private static void check(boolean condition, String message) {
        if (!condition) {
            throw new AssertionError(message);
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
        test("preorderTraversal visits root then left then right", () -> {
            Solution.TreeNode root = build(1, null, 2, 3);
            eq(Arrays.asList(1, 2, 3), Solution.preorderTraversal(root));
            eq(new ArrayList<>(), Solution.preorderTraversal(null));
        });

        test("maxDepth returns the longest root-to-leaf path", () -> {
            eq(3, Solution.maxDepth(build(1, null, 2, 3)));
            eq(0, Solution.maxDepth(null));
            eq(1, Solution.maxDepth(build(7)));
        });

        test("levelOrder groups nodes by depth", () -> {
            Solution.TreeNode root = build(3, 9, 20, null, null, 15, 7);
            List<List<Integer>> expected = new ArrayList<>();
            expected.add(Arrays.asList(3));
            expected.add(Arrays.asList(9, 20));
            expected.add(Arrays.asList(15, 7));
            eq(expected, Solution.levelOrder(root));
            eq(new ArrayList<>(), Solution.levelOrder(null));
        });

        test("isValidBST checks the whole subtree range", () -> {
            check(Solution.isValidBST(build(2, 1, 3)), "2 with children 1 and 3 is valid");
            check(!Solution.isValidBST(build(5, 1, 4, null, null, 3, 6)), "right subtree has a value below 5");
            check(!Solution.isValidBST(build(2, 2, 3)), "duplicate value is invalid");
            check(Solution.isValidBST(null), "empty tree is valid");
            check(Solution.isValidBST(build(2147483647)), "single max-value node is valid");
        });

        test("numIslands counts connected land components", () -> {
            char[][] grid = {
                {'1', '1', '0', '0', '0'},
                {'1', '1', '0', '0', '0'},
                {'0', '0', '1', '0', '0'},
                {'0', '0', '0', '1', '1'}
            };
            eq(3, Solution.numIslands(grid));
            eq(0, Solution.numIslands(new char[][]{}));
            eq(0, Solution.numIslands(new char[][]{{'0', '0'}, {'0', '0'}}));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
