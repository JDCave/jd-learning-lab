import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Solution {
    public static class Task {
        public final int id;
        public final String topic;
        public final int minutes;
        public final int priority;
        public final int[] prerequisites;

        public Task(int id, String topic, int minutes, int priority, int... prerequisites) {
            this.id = id;
            this.topic = topic;
            this.minutes = minutes;
            this.priority = priority;
            this.prerequisites = prerequisites == null ? new int[0] : prerequisites.clone();
        }
    }

    public static int compactSortedIds(int[] ids) {
        if (ids == null || ids.length == 0) {
            return 0;
        }
        int slow = 1;
        for (int fast = 1; fast < ids.length; fast++) {
            if (ids[fast] != ids[slow - 1]) {
                ids[slow++] = ids[fast];
            }
        }
        return slow;
    }

    public static Map<String, Integer> totalMinutesByTopic(Task[] tasks) {
        Map<String, Integer> totals = new HashMap<>();
        if (tasks == null) {
            return totals;
        }
        for (Task task : tasks) {
            if (task == null) {
                continue;
            }
            String topic = task.topic == null ? "" : task.topic;
            totals.put(topic, totals.getOrDefault(topic, 0) + task.minutes);
        }
        return totals;
    }

    public static List<Integer> dependencyOrder(Task[] tasks) {
        List<Integer> order = new ArrayList<>();
        if (tasks == null || tasks.length == 0) {
            return order;
        }
        Map<Integer, Task> byId = new HashMap<>();
        for (Task task : tasks) {
            if (task == null || byId.put(task.id, task) != null) {
                return new ArrayList<>();
            }
        }
        Map<Integer, Integer> state = new HashMap<>();
        for (Task task : tasks) {
            if (state.getOrDefault(task.id, 0) == 0 && !visit(task.id, byId, state, order)) {
                return new ArrayList<>();
            }
        }
        return order;
    }

    private static boolean visit(int id, Map<Integer, Task> byId, Map<Integer, Integer> state, List<Integer> order) {
        int currentState = state.getOrDefault(id, 0);
        if (currentState == 1) {
            return false;
        }
        if (currentState == 2) {
            return true;
        }
        Task task = byId.get(id);
        if (task == null) {
            return false;
        }
        state.put(id, 1);
        for (int prerequisite : task.prerequisites) {
            if (!byId.containsKey(prerequisite) || !visit(prerequisite, byId, state, order)) {
                return false;
            }
        }
        state.put(id, 2);
        order.add(id);
        return true;
    }

    public static Task[] sortForPlanning(Task[] tasks) {
        if (tasks == null) {
            return new Task[0];
        }
        Task[] sorted = Arrays.copyOf(tasks, tasks.length);
        Arrays.sort(sorted, (first, second) -> {
            int priorityCompare = Integer.compare(second.priority, first.priority);
            if (priorityCompare != 0) {
                return priorityCompare;
            }
            int minutesCompare = Integer.compare(first.minutes, second.minutes);
            if (minutesCompare != 0) {
                return minutesCompare;
            }
            return Integer.compare(first.id, second.id);
        });
        return sorted;
    }

    public static int countWithPriorityAtLeast(Task[] sortedTasks, int threshold) {
        if (sortedTasks == null || sortedTasks.length == 0) {
            return 0;
        }
        int left = 0;
        int right = sortedTasks.length;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (sortedTasks[mid].priority >= threshold) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }
        return left;
    }

    public static int bestFocusStreak(int[] dailyMinutes) {
        if (dailyMinutes == null || dailyMinutes.length == 0) {
            return 0;
        }
        int current = 0;
        int best = 0;
        for (int minutes : dailyMinutes) {
            current = Math.max(0, current + minutes);
            best = Math.max(best, current);
        }
        return best;
    }
}
