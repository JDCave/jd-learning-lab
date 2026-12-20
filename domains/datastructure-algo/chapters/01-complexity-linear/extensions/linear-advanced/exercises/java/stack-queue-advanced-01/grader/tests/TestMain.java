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
        test("evalRPN respects operand order and integer division", () -> {
            eq(9, Solution.evalRPN(new String[]{"2", "1", "+", "3", "*"}));
            eq(6, Solution.evalRPN(new String[]{"4", "13", "5", "/", "+"}));
            eq(22, Solution.evalRPN(new String[]{"10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"}));
            eq(-3, Solution.evalRPN(new String[]{"-2", "1", "-"}));
        });

        test("simplifyPath removes dot segments and duplicate slashes", () -> {
            eq("/c", Solution.simplifyPath("/a/./b/../../c/"));
            eq("/", Solution.simplifyPath("/../"));
            eq("/home/foo", Solution.simplifyPath("/home//foo/"));
            eq("/", Solution.simplifyPath("/"));
            eq("/a/b", Solution.simplifyPath("/a/b/"));
        });

        test("MyCircularQueue tracks size and wraps around", () -> {
            Solution.MyCircularQueue queue = new Solution.MyCircularQueue(3);
            check(queue.isEmpty(), "new queue is empty");
            check(queue.enQueue(1), "enqueue 1");
            check(queue.enQueue(2), "enqueue 2");
            check(queue.enQueue(3), "enqueue 3");
            check(!queue.enQueue(4), "queue is full");
            eq(1, queue.Front());
            eq(3, queue.Rear());
            check(queue.deQueue(), "dequeue one item");
            check(queue.enQueue(4), "enqueue after dequeue");
            eq(4, queue.Rear());
            eq(2, queue.Front());
            check(queue.isFull(), "queue should be full again");
        });

        test("MyCircularQueue supports capacity one", () -> {
            Solution.MyCircularQueue queue = new Solution.MyCircularQueue(1);
            check(queue.enQueue(9), "enqueue into capacity one");
            check(queue.isFull(), "queue is full");
            check(!queue.enQueue(10), "cannot enqueue when full");
            eq(9, queue.Front());
            eq(9, queue.Rear());
            check(queue.deQueue(), "dequeue from capacity one");
            check(queue.isEmpty(), "queue is empty after dequeue");
        });

        System.out.println("SUMMARY passed=" + passed + " failed=" + failed);
        if (failed > 0) {
            System.exit(1);
        }
    }
}
