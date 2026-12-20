import java.util.ArrayDeque;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.Map;

public class Solution {
    public static class LRUCache {
        private final int capacity;
        private final LinkedHashMap<Integer, Integer> entries;

        public LRUCache(int capacity) {
            this.capacity = capacity;
            this.entries = new LinkedHashMap<>(capacity, 0.75f, true);
        }

        public int get(int key) {
            Integer value = entries.get(key);
            return value == null ? -1 : value;
        }

        public void put(int key, int value) {
            if (entries.containsKey(key)) {
                entries.put(key, value);
                return;
            }
            if (entries.size() >= capacity) {
                Map.Entry<Integer, Integer> oldest = entries.entrySet().iterator().next();
                entries.remove(oldest.getKey());
            }
            entries.put(key, value);
        }
    }

    public static class MinStack {
        private final Deque<Integer> values = new ArrayDeque<>();
        private final Deque<Integer> minimums = new ArrayDeque<>();

        public MinStack() {
        }

        public void push(int val) {
            values.push(val);
            if (minimums.isEmpty() || val <= minimums.peek()) {
                minimums.push(val);
            } else {
                minimums.push(minimums.peek());
            }
        }

        public void pop() {
            values.pop();
            minimums.pop();
        }

        public int top() {
            return values.peek();
        }

        public int getMin() {
            return minimums.peek();
        }
    }
}
