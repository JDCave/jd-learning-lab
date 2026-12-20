# graph-advanced-01：拓扑排序、最短路径与最小生成树

**层级：80% Extension（80% 扩展）**

## 目标

在基础 DFS/BFS 之上练习三类图算法：有向无环图的拓扑排序、非负边权的单源最短路径和最小生成树。完成后应能说明每种算法适用的图类型和边权条件。

## 需要实现

打开 `practice/java/graph-advanced-01/src/Solution.java`：

1. `findOrder(int numCourses, int[][] prerequisites)`
   课程编号为 `0..numCourses-1`，`prerequisites[i] = [a, b]` 表示学习 a 前必须先学 b。返回一个合法学习顺序；存在环时返回空数组。
2. `networkDelayTime(int[][] times, int n, int k)`
   节点编号 `1..n`，`times[i] = [u, v, w]` 表示有向边 `u -> v`，耗时 w。返回从 k 出发让所有节点收到信号的最短总时间；存在不可达节点时返回 -1。
3. `minCostConnectPoints(int[][] points)`
   返回连接所有点的最小总费用，边权为曼哈顿距离 `|x1 - x2| + |y1 - y2|`。任意两点都可以连接。
4. `ladderLength(String beginWord, String endWord, List<String> wordList)`
   每次只能把一个字母改成另一个字母，且修改后的单词必须在 `wordList` 中。返回从 `beginWord` 到 `endWord` 的最短转换序列长度（包含起点和终点）；无法转换返回 0。

## 行为示例

```java
Solution.findOrder(2, new int[][]{{1, 0}}); // [0, 1]
Solution.networkDelayTime(new int[][]{{2, 1, 1}, {2, 3, 1}, {3, 4, 1}}, 4, 2); // 2
Solution.minCostConnectPoints(new int[][]{{0, 0}, {2, 2}, {3, 10}, {5, 2}, {7, 0}}); // 20
```

## 边界与约定

- 拓扑排序有多个答案时返回任意合法顺序；存在环时返回空数组。
- `networkDelayTime` 的边权为非负整数；不可达节点必须返回 -1。
- `minCostConnectPoints` 只有一个点时返回 0。
- `ladderLength` 的 `beginWord` 不一定在 `wordList` 中；`endWord` 不在 `wordList` 中时返回 0。

## 本地验证

在 `practice/java/graph-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 拓扑排序用入度和队列；如果输出节点数少于课程数，说明存在环。
- Dijkstra 使用优先队列保存“节点和当前最短距离”，弹出距离大于当前记录时跳过。
- Prim 维护每个未访问点到已选集合的最小边；Kruskal 需要按边权排序并用并查集判断环。
- 单词接龙按层 BFS；每一层代表一次字母替换。
