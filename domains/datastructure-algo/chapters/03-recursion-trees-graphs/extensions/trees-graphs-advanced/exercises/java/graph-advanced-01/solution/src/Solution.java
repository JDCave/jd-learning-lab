import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.PriorityQueue;
import java.util.Queue;
import java.util.Set;

public class Solution {
    public static int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) {
            graph.add(new ArrayList<>());
        }
        int[] indegree = new int[numCourses];
        for (int[] prerequisite : prerequisites) {
            int course = prerequisite[0];
            int previous = prerequisite[1];
            graph.get(previous).add(course);
            indegree[course]++;
        }
        Queue<Integer> queue = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) {
                queue.offer(i);
            }
        }
        int[] order = new int[numCourses];
        int index = 0;
        while (!queue.isEmpty()) {
            int course = queue.poll();
            order[index++] = course;
            for (int next : graph.get(course)) {
                indegree[next]--;
                if (indegree[next] == 0) {
                    queue.offer(next);
                }
            }
        }
        return index == numCourses ? order : new int[0];
    }

    public static int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> graph = new ArrayList<>();
        for (int i = 0; i <= n; i++) {
            graph.add(new ArrayList<>());
        }
        for (int[] edge : times) {
            graph.get(edge[0]).add(new int[]{edge[1], edge[2]});
        }
        int[] distance = new int[n + 1];
        Arrays.fill(distance, Integer.MAX_VALUE);
        distance[k] = 0;
        PriorityQueue<int[]> queue = new PriorityQueue<>((first, second) -> Integer.compare(first[0], second[0]));
        queue.offer(new int[]{0, k});
        while (!queue.isEmpty()) {
            int[] current = queue.poll();
            int currentDistance = current[0];
            int node = current[1];
            if (currentDistance > distance[node]) {
                continue;
            }
            for (int[] edge : graph.get(node)) {
                int next = edge[0];
                int candidate = currentDistance + edge[1];
                if (candidate < distance[next]) {
                    distance[next] = candidate;
                    queue.offer(new int[]{candidate, next});
                }
            }
        }
        int answer = 0;
        for (int node = 1; node <= n; node++) {
            if (distance[node] == Integer.MAX_VALUE) {
                return -1;
            }
            answer = Math.max(answer, distance[node]);
        }
        return answer;
    }

    public static int minCostConnectPoints(int[][] points) {
        int n = points.length;
        if (n <= 1) {
            return 0;
        }
        boolean[] used = new boolean[n];
        int[] best = new int[n];
        Arrays.fill(best, Integer.MAX_VALUE);
        best[0] = 0;
        int total = 0;
        for (int step = 0; step < n; step++) {
            int chosen = -1;
            for (int i = 0; i < n; i++) {
                if (!used[i] && (chosen == -1 || best[i] < best[chosen])) {
                    chosen = i;
                }
            }
            used[chosen] = true;
            total += best[chosen];
            for (int next = 0; next < n; next++) {
                if (!used[next]) {
                    int cost = Math.abs(points[chosen][0] - points[next][0])
                        + Math.abs(points[chosen][1] - points[next][1]);
                    best[next] = Math.min(best[next], cost);
                }
            }
        }
        return total;
    }

    public static int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> dictionary = new HashSet<>(wordList);
        if (!dictionary.contains(endWord)) {
            return 0;
        }
        if (beginWord.equals(endWord)) {
            return 1;
        }
        Queue<String> queue = new ArrayDeque<>();
        Set<String> visited = new HashSet<>();
        queue.offer(beginWord);
        visited.add(beginWord);
        int length = 1;
        while (!queue.isEmpty()) {
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                String word = queue.poll();
                char[] characters = word.toCharArray();
                for (int position = 0; position < characters.length; position++) {
                    char original = characters[position];
                    for (char letter = 'a'; letter <= 'z'; letter++) {
                        if (letter == original) {
                            continue;
                        }
                        characters[position] = letter;
                        String next = new String(characters);
                        if (dictionary.contains(next) && visited.add(next)) {
                            if (next.equals(endWord)) {
                                return length + 1;
                            }
                            queue.offer(next);
                        }
                    }
                    characters[position] = original;
                }
            }
            length++;
        }
        return 0;
    }
}
