import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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

    private static void checkOrder(int numCourses, int[][] prerequisites, int[] order) {
        eq(numCourses, order.length);
        Map<Integer, Integer> position = new HashMap<>();
        for (int i = 0; i < order.length; i++) {
            position.put(order[i], i);
        }
        for (int[] prerequisite : prerequisites) {
            check(position.get(prerequisite[1]) < position.get(prerequisite[0]), "prerequisite must come first");
        }
    }

    public static void main(String[] args) {
        test("findOrder returns a valid topological order", () -> {
            int[][] prerequisites = {{1, 0}, {2, 0}, {3, 1}, {3, 2}};
            checkOrder(4, prerequisites, Solution.findOrder(4, prerequisites));
            checkOrder(2, new int[][]{{1, 0}}, Solution.findOrder(2, new int[][]{{1, 0}}));
        });

        test("findOrder returns empty for a cycle", () -> {
            eq(0, Solution.findOrder(2, new int[][]{{1, 0}, {0, 1}}).length);
            eq(0, Solution.findOrder(1, new int[][]{{0, 0}}).length);
        });

        test("networkDelayTime uses non-negative shortest paths", () -> {
            eq(2, Solution.networkDelayTime(new int[][]{{2, 1, 1}, {2, 3, 1}, {3, 4, 1}}, 4, 2));
            eq(-1, Solution.networkDelayTime(new int[][]{{1, 2, 1}}, 3, 1));
            eq(0, Solution.networkDelayTime(new int[][]{}, 1, 1));
        });

        test("minCostConnectPoints finds a minimum spanning tree", () -> {
            eq(20, Solution.minCostConnectPoints(new int[][]{{0, 0}, {2, 2}, {3, 10}, {5, 2}, {7, 0}}));
            eq(0, Solution.minCostConnectPoints(new int[][]{{1, 1}}));
            eq(10, Solution.minCostConnectPoints(new int[][]{{0, 0}, {10, 0}}));
        });

        test("ladderLength performs multi-step BFS", () -> {
            List<String> words = Arrays.asList("hot", "dot", "dog", "lot", "log", "cog");
            eq(5, Solution.ladderLength("hit", "cog", words));
            eq(0, Solution.ladderLength("hit", "cog", Arrays.asList("hot", "dot", "dog", "lot", "log")));
            eq(0, Solution.ladderLength("hit", "cog", Arrays.asList("hot")));
            eq(1, Solution.ladderLength("hit", "hit", Arrays.asList("hit")));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
