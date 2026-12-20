import java.util.ArrayList;
import java.util.List;

public class Solution {
    public static class Trie {
        private static class Node {
            Node[] children = new Node[26];
            boolean end;
        }

        private final Node root = new Node();

        public Trie() {
        }

        public void insert(String word) {
            Node node = root;
            for (int i = 0; i < word.length(); i++) {
                int index = word.charAt(i) - 'a';
                if (node.children[index] == null) {
                    node.children[index] = new Node();
                }
                node = node.children[index];
            }
            node.end = true;
        }

        public boolean search(String word) {
            Node node = traverse(word);
            return node != null && node.end;
        }

        public boolean startsWith(String prefix) {
            return traverse(prefix) != null;
        }

        private Node traverse(String text) {
            Node node = root;
            for (int i = 0; i < text.length(); i++) {
                int index = text.charAt(i) - 'a';
                if (node.children[index] == null) {
                    return null;
                }
                node = node.children[index];
            }
            return node;
        }
    }

    public static class DSU {
        private final int[] parent;
        private final int[] size;
        private int components;

        public DSU(int n) {
            parent = new int[n];
            size = new int[n];
            components = n;
            for (int i = 0; i < n; i++) {
                parent[i] = i;
                size[i] = 1;
            }
        }

        public int find(int x) {
            if (parent[x] != x) {
                parent[x] = find(parent[x]);
            }
            return parent[x];
        }

        public void union(int a, int b) {
            int rootA = find(a);
            int rootB = find(b);
            if (rootA == rootB) {
                return;
            }
            if (size[rootA] < size[rootB]) {
                int temp = rootA;
                rootA = rootB;
                rootB = temp;
            }
            parent[rootB] = rootA;
            size[rootA] += size[rootB];
            components--;
        }

        public int count() {
            return components;
        }
    }

    public static class Fenwick {
        private final int[] tree;

        public Fenwick(int n) {
            tree = new int[n + 1];
        }

        public void add(int index, int delta) {
            for (int i = index; i < tree.length; i += i & -i) {
                tree[i] += delta;
            }
        }

        public int prefixSum(int index) {
            int sum = 0;
            for (int i = index; i > 0; i -= i & -i) {
                sum += tree[i];
            }
            return sum;
        }
    }

    public static List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        boolean[] used = new boolean[nums.length];
        backtrackPermute(nums, used, new ArrayList<>(), result);
        return result;
    }

    private static void backtrackPermute(int[] nums, boolean[] used, List<Integer> current,
                                         List<List<Integer>> result) {
        if (current.size() == nums.length) {
            result.add(new ArrayList<>(current));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) {
                continue;
            }
            used[i] = true;
            current.add(nums[i]);
            backtrackPermute(nums, used, current, result);
            current.remove(current.size() - 1);
            used[i] = false;
        }
    }

    public static int totalNQueens(int n) {
        boolean[] columns = new boolean[n];
        boolean[] mainDiagonals = new boolean[2 * n];
        boolean[] antiDiagonals = new boolean[2 * n];
        return placeQueens(0, n, columns, mainDiagonals, antiDiagonals);
    }

    private static int placeQueens(int row, int n, boolean[] columns,
                                   boolean[] mainDiagonals, boolean[] antiDiagonals) {
        if (row == n) {
            return 1;
        }
        int count = 0;
        for (int column = 0; column < n; column++) {
            int mainIndex = row - column + n;
            int antiIndex = row + column;
            if (columns[column] || mainDiagonals[mainIndex] || antiDiagonals[antiIndex]) {
                continue;
            }
            columns[column] = true;
            mainDiagonals[mainIndex] = true;
            antiDiagonals[antiIndex] = true;
            count += placeQueens(row + 1, n, columns, mainDiagonals, antiDiagonals);
            columns[column] = false;
            mainDiagonals[mainIndex] = false;
            antiDiagonals[antiIndex] = false;
        }
        return count;
    }

    public static boolean exist(char[][] board, String word) {
        if (board == null || board.length == 0 || word == null) {
            return false;
        }
        if (word.isEmpty()) {
            return true;
        }
        for (int row = 0; row < board.length; row++) {
            for (int column = 0; column < board[row].length; column++) {
                if (searchWord(board, word, row, column, 0)) {
                    return true;
                }
            }
        }
        return false;
    }

    private static boolean searchWord(char[][] board, String word, int row, int column, int index) {
        if (index == word.length()) {
            return true;
        }
        if (row < 0 || row >= board.length || column < 0 || column >= board[row].length
                || board[row][column] != word.charAt(index)) {
            return false;
        }
        char current = board[row][column];
        board[row][column] = '#';
        boolean found = searchWord(board, word, row + 1, column, index + 1)
            || searchWord(board, word, row - 1, column, index + 1)
            || searchWord(board, word, row, column + 1, index + 1)
            || searchWord(board, word, row, column - 1, index + 1);
        board[row][column] = current;
        return found;
    }
}
