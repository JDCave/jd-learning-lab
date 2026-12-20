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
        test("buildTree reconstructs from preorder and inorder", () -> {
            Solution.TreeNode tree = Solution.buildTree(
                new int[]{3, 9, 20, 15, 7},
                new int[]{9, 3, 15, 20, 7}
            );
            eq(3, tree.val);
            eq(9, tree.left.val);
            eq(20, tree.right.val);
            eq(15, tree.right.left.val);
            eq(7, tree.right.right.val);
            check(Solution.buildTree(new int[]{}, new int[]{}) == null, "empty input returns null");
        });

        test("diameterOfBinaryTree finds the longest path in edges", () -> {
            eq(3, Solution.diameterOfBinaryTree(build(1, 2, 3, 4, 5)));
            eq(1, Solution.diameterOfBinaryTree(build(1, 2)));
            eq(0, Solution.diameterOfBinaryTree(null));
        });

        test("kthSmallest uses BST inorder order", () -> {
            Solution.TreeNode tree = build(5, 3, 6, 2, 4, null, null, 1);
            eq(1, Solution.kthSmallest(tree, 1));
            eq(3, Solution.kthSmallest(tree, 3));
            eq(6, Solution.kthSmallest(tree, 6));
        });

        test("findKthLargest keeps the k largest values", () -> {
            eq(5, Solution.findKthLargest(new int[]{3, 2, 1, 5, 6, 4}, 2));
            eq(6, Solution.findKthLargest(new int[]{3, 2, 1, 5, 6, 4}, 1));
            eq(1, Solution.findKthLargest(new int[]{1}, 1));
        });

        test("topKFrequent returns the keys with highest counts", () -> {
            int[] result = Solution.topKFrequent(new int[]{1, 1, 1, 2, 2, 3}, 2);
            Arrays.sort(result);
            check(Arrays.equals(new int[]{1, 2}, result), "expected keys 1 and 2");
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
