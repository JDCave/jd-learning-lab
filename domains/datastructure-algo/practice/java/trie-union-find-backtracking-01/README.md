# trie-union-find-backtracking-01：Trie、并查集、树状数组与回溯

**层级：80% Extension（80% 扩展）**

## 目标

练习三种高级索引结构的基本操作，并用回溯处理排列、N 皇后和二维单词搜索。完成后应能说明每种结构的查询模式和维护成本。

## 需要实现

打开 `practice/java/trie-union-find-backtracking-01/src/Solution.java`：

1. `Trie`
   实现 `insert(String word)`、`search(String word)`、`startsWith(String prefix)`。单词和前缀只包含小写字母。
2. `DSU`
   构造方法接收节点数 n，节点编号 `0..n-1`。实现 `find(int x)`、`union(int a, int b)`、`count()`。`count()` 返回当前连通分量数量。
3. `Fenwick`
   构造方法接收数组长度 n，内部使用 1 到 n 的下标。实现 `add(int index, int delta)` 和 `prefixSum(int index)` 前缀和查询。`index <= 0` 时 `prefixSum` 返回 0。
4. `permute(int[] nums)`
   返回数组所有不重复的全排列。数组元素互不相同。
5. `totalNQueens(int n)`
   返回 n 皇后问题的解的数量。
6. `exist(char[][] board, String word)`
   判断单词是否存在于由相邻格子（上下左右）组成的路径中，同一个格子不能重复使用。

## 行为示例

```java
Solution.Trie trie = new Solution.Trie();
trie.insert("apple");
trie.search("apple");   // true
trie.search("app");     // false
trie.startsWith("app"); // true

Solution.Fenwick fenwick = new Solution.Fenwick(5);
fenwick.add(1, 1);
fenwick.add(2, 3);
fenwick.prefixSum(2);   // 4
Solution.totalNQueens(4); // 2
```

## 边界与约定

- Trie 的 `search` 必须在单词结尾标记处返回 true；`startsWith` 只需要路径存在。
- 并查集合并已经连通的节点时，连通分量数量不能减少。
- Fenwick 的前缀和查询包含传入的下标。
- 回溯在递归返回后必须撤销选择或恢复棋盘，否则后续分支会读到脏状态。

## 本地验证

在 `practice/java/trie-union-find-backtracking-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- Trie 节点保存 26 个子节点和一个“单词结束”标记。
- 并查集的 `find` 可以做路径压缩，`union` 可以按大小合并。
- Fenwick 的 `add` 让下标不断加上最低位的 1；`prefixSum` 让下标不断减去最低位的 1。
- N 皇后使用三个布尔数组记录列、主对角线和副对角线冲突。
- 单词搜索在进入格子时标记访问，失败返回前恢复原字符。
