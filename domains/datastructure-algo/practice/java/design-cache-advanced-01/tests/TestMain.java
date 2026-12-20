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
        test("LRU evicts the least recently used key", () -> {
            Solution.LRUCache cache = new Solution.LRUCache(2);
            cache.put(1, 1);
            cache.put(2, 2);
            eq(1, cache.get(1));
            cache.put(3, 3);
            eq(-1, cache.get(2));
            cache.put(4, 4);
            eq(-1, cache.get(1));
            eq(3, cache.get(3));
            eq(4, cache.get(4));
        });

        test("LRU updates existing keys and handles capacity one", () -> {
            Solution.LRUCache cache = new Solution.LRUCache(2);
            cache.put(1, 1);
            cache.put(2, 2);
            cache.put(1, 10);
            cache.put(3, 3);
            eq(10, cache.get(1));
            eq(-1, cache.get(2));

            Solution.LRUCache single = new Solution.LRUCache(1);
            single.put(5, 5);
            single.put(6, 6);
            eq(-1, single.get(5));
            eq(6, single.get(6));
        });

        test("MinStack returns the minimum in O(1) after updates", () -> {
            Solution.MinStack stack = new Solution.MinStack();
            stack.push(-2);
            stack.push(0);
            stack.push(-3);
            eq(-3, stack.getMin());
            stack.pop();
            eq(0, stack.top());
            eq(-2, stack.getMin());
            stack.push(-2);
            stack.pop();
            eq(-2, stack.getMin());
        });

        test("MinStack handles repeated minimum values", () -> {
            Solution.MinStack stack = new Solution.MinStack();
            stack.push(1);
            stack.push(1);
            stack.push(2);
            eq(1, stack.getMin());
            stack.pop();
            stack.pop();
            eq(1, stack.getMin());
            stack.pop();
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
