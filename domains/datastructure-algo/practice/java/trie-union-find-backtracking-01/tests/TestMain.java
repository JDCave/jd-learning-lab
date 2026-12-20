import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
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

    public static void main(String[] args) {
        test("Trie distinguishes words from prefixes", () -> {
            Solution.Trie trie = new Solution.Trie();
            trie.insert("apple");
            check(trie.search("apple"), "apple is present");
            check(!trie.search("app"), "app is only a prefix");
            check(trie.startsWith("app"), "app is a prefix");
            trie.insert("app");
            check(trie.search("app"), "app is now a word");
            check(!trie.search("banana"), "banana is not present");
        });

        test("DSU tracks component count", () -> {
            Solution.DSU dsu = new Solution.DSU(5);
            eq(5, dsu.count());
            dsu.union(0, 1);
            dsu.union(2, 3);
            eq(3, dsu.count());
            dsu.union(1, 3);
            eq(2, dsu.count());
            check(dsu.find(0) == dsu.find(3), "0 and 3 are connected");
            dsu.union(0, 3);
            eq(2, dsu.count());
        });

        test("Fenwick supports point updates and prefix sums", () -> {
            Solution.Fenwick fenwick = new Solution.Fenwick(5);
            fenwick.add(1, 1);
            fenwick.add(2, 3);
            fenwick.add(3, 5);
            fenwick.add(5, 2);
            eq(9, fenwick.prefixSum(3));
            eq(11, fenwick.prefixSum(5));
            fenwick.add(4, 4);
            eq(13, fenwick.prefixSum(4));
            eq(0, fenwick.prefixSum(0));
        });

        test("permute returns all permutations", () -> {
            List<List<Integer>> expected = Arrays.asList(
                Arrays.asList(1, 2, 3),
                Arrays.asList(1, 3, 2),
                Arrays.asList(2, 1, 3),
                Arrays.asList(2, 3, 1),
                Arrays.asList(3, 1, 2),
                Arrays.asList(3, 2, 1)
            );
            eq(expected, Solution.permute(new int[]{1, 2, 3}));
            eq(Arrays.asList(Arrays.asList(1)), Solution.permute(new int[]{1}));
        });

        test("totalNQueens counts valid placements", () -> {
            eq(1, Solution.totalNQueens(1));
            eq(0, Solution.totalNQueens(2));
            eq(2, Solution.totalNQueens(4));
            eq(10, Solution.totalNQueens(5));
        });

        test("exist restores the board after failed searches", () -> {
            char[][] board = {
                {'A', 'B', 'C', 'E'},
                {'S', 'F', 'C', 'S'},
                {'A', 'D', 'E', 'E'}
            };
            check(Solution.exist(board, "ABCCED"), "ABCCED exists");
            check(Solution.exist(board, "SEE"), "SEE exists");
            check(!Solution.exist(board, "ABCB"), "ABCB does not exist");
            check(Solution.exist(board, ""), "empty word is trivially found");
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
