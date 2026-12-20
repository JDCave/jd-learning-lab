import java.util.ArrayList;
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

    private static void eqArray(int[] expected, int[] actual) {
        if (!Arrays.equals(expected, actual)) {
            throw new AssertionError("expected=" + Arrays.toString(expected) + ", actual=" + Arrays.toString(actual));
        }
    }

    private static void checkTopologicalOrder(Solution.Task[] tasks, List<Integer> order) {
        eq(tasks.length, order.size());
        Map<Integer, Integer> position = new HashMap<>();
        for (int i = 0; i < order.size(); i++) {
            position.put(order.get(i), i);
        }
        for (Solution.Task task : tasks) {
            for (int prerequisite : task.prerequisites) {
                check(position.containsKey(prerequisite), "missing prerequisite " + prerequisite);
                check(position.get(prerequisite) < position.get(task.id), "prerequisite must come first");
            }
        }
    }

    public static void main(String[] args) {
        test("compactSortedIds removes duplicates in place", () -> {
            int[] ids = {1, 1, 2, 2, 2, 3};
            eq(3, Solution.compactSortedIds(ids));
            eqArray(new int[]{1, 2, 3}, Arrays.copyOf(ids, 3));
            eq(0, Solution.compactSortedIds(new int[]{}));
            int[] single = {4};
            eq(1, Solution.compactSortedIds(single));
        });

        test("totalMinutesByTopic aggregates and handles empty input", () -> {
            Solution.Task[] tasks = {
                new Solution.Task(1, "array", 30, 3),
                new Solution.Task(2, "hash", 20, 2),
                new Solution.Task(3, "array", 15, 1)
            };
            Map<String, Integer> expected = new HashMap<>();
            expected.put("array", 45);
            expected.put("hash", 20);
            eq(expected, Solution.totalMinutesByTopic(tasks));
            eq(new HashMap<>(), Solution.totalMinutesByTopic(null));
            eq(new HashMap<>(), Solution.totalMinutesByTopic(new Solution.Task[]{}));
        });

        test("dependencyOrder returns a valid order for a DAG", () -> {
            Solution.Task[] tasks = {
                new Solution.Task(1, "array", 30, 3),
                new Solution.Task(2, "hash", 20, 2, 1),
                new Solution.Task(3, "tree", 40, 1, 2)
            };
            List<Integer> order = Solution.dependencyOrder(tasks);
            eq(Arrays.asList(1, 2, 3), order);
            checkTopologicalOrder(tasks, order);
        });

        test("dependencyOrder rejects cycles, unknown prerequisites and duplicate ids", () -> {
            eq(new ArrayList<>(), Solution.dependencyOrder(new Solution.Task[]{
                new Solution.Task(1, "a", 1, 1, 2),
                new Solution.Task(2, "b", 1, 1, 1)
            }));
            eq(new ArrayList<>(), Solution.dependencyOrder(new Solution.Task[]{
                new Solution.Task(1, "a", 1, 1, 99)
            }));
            eq(new ArrayList<>(), Solution.dependencyOrder(new Solution.Task[]{
                new Solution.Task(1, "a", 1, 1),
                new Solution.Task(1, "b", 1, 1)
            }));
            eq(new ArrayList<>(), Solution.dependencyOrder(null));
        });

        test("sortForPlanning and binary counting use the same ordering", () -> {
            Solution.Task[] tasks = {
                new Solution.Task(1, "a", 40, 1),
                new Solution.Task(2, "b", 10, 3),
                new Solution.Task(3, "c", 30, 2),
                new Solution.Task(4, "d", 20, 3)
            };
            Solution.Task[] sorted = Solution.sortForPlanning(tasks);
            int[] ids = new int[sorted.length];
            for (int i = 0; i < sorted.length; i++) {
                ids[i] = sorted[i].id;
            }
            eqArray(new int[]{2, 4, 3, 1}, ids);
            eq(1, tasks[0].id);
            eq(2, tasks[1].id);
            eq(2, Solution.countWithPriorityAtLeast(sorted, 3));
            eq(3, Solution.countWithPriorityAtLeast(sorted, 2));
            eq(0, Solution.countWithPriorityAtLeast(sorted, 4));
            eq(0, Solution.countWithPriorityAtLeast(new Solution.Task[]{}, 1));
        });

        test("bestFocusStreak handles empty, all-negative and positive windows", () -> {
            eq(8, Solution.bestFocusStreak(new int[]{0, 3, 0, 5, 0}));
            eq(0, Solution.bestFocusStreak(new int[]{-2, -1, -3}));
            eq(5, Solution.bestFocusStreak(new int[]{5}));
            eq(0, Solution.bestFocusStreak(new int[]{}));
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
