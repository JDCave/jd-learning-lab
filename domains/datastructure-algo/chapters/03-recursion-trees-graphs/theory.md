# 递归、树与图遍历

**层级：20% Core（20% 核心）**

## 这个核心概念解决什么

数组可以按下标顺序一次扫完，树和图不行。树由父子关系连接，图由节点和边连接，访问一个节点后还要沿着邻接关系继续访问其他节点。递归可以把树问题写成“当前节点做什么，子节点返回什么”；深度优先搜索（DFS）沿一条路径深入，广度优先搜索（BFS）按距离逐层扩展。

## 生活化类比

**类比**：检查一栋楼的所有房间时，DFS 像沿走廊一直走到尽头，再退回上一层找未检查的岔路；BFS 像从入口按楼层一圈圈向外扩展。递归相当于给每个房间发一张检查清单，内容是“检查本房间，再让每个子房间按同一张清单检查”；访问标记像门上的已检查贴纸。

DFS 适合路径、连通性、子树统计和回溯；BFS 适合无权图中的最短步数和层序输出。树是特殊的图，子树天然没有环，因此树上的递归通常不需要访问集合；网格和一般图可能有环，需要 `visited` 集合或原地标记。

## 二叉树遍历的基本框架

前序、中序、后序的区别是“访问当前节点”发生在递归左右子树之前、之间还是之后。三种遍历的时间都是 O(n)，递归栈最坏为 O(n)。层序遍历使用队列，按层保存下一层节点。

```java
import java.util.ArrayList;
import java.util.List;

static void preorder(TreeNode node, List<Integer> result) {
    if (node == null) {
        return;
    }
    result.add(node.val);
    preorder(node.left, result);
    preorder(node.right, result);
}
```

递归函数先写终止条件，再写当前层处理，最后调用子问题。二叉搜索树（BST）的中序遍历结果严格递增，因此验证 BST 时可以使用“中序序列必须递增”或“节点值必须在上下界之间”的约束。

## 图与网格遍历

邻接表适合保存稀疏图。BFS 使用队列，并在入队时标记已访问；DFS 使用递归栈或显式栈，进入节点时标记。网格题通常把上下左右四个方向当作邻接关系；岛屿数量可以用 DFS/BFS 将遇到的陆地标记为已访问。

```java
import java.util.ArrayDeque;
import java.util.Queue;

static int shortestSteps(int start, int target, boolean[][] graph) {
    boolean[] visited = new boolean[graph.length];
    Queue<Integer> queue = new ArrayDeque<>();
    queue.offer(start);
    visited[start] = true;
    int steps = 0;
    while (!queue.isEmpty()) {
        int size = queue.size();
        for (int i = 0; i < size; i++) {
            int node = queue.poll();
            if (node == target) {
                return steps;
            }
            for (int next = 0; next < graph.length; next++) {
                if (graph[node][next] && !visited[next]) {
                    visited[next] = true;
                    queue.offer(next);
                }
            }
        }
        steps++;
    }
    return -1;
}
```

## 常见错误

- 递归函数没有写终止条件，或把终止条件写成 `node.left == null` 而不是先判断 `node == null`。
- 在图上遍历时只在出队时标记访问，导致同一节点被多次入队。
- 把树当成普通图并使用不必要的 `visited`，或者把网格的坐标越界和已访问判断混在一起。
- BST 验证只比较当前节点和左右子节点，没有检查整个左子树和右子树的范围。
- 递归深度可能达到 O(n)，没有考虑 Java 调用栈溢出的风险；必要时改用显式栈。

## 练习

打开 `practice/java/tree-graph-01/`，完成二叉树前序遍历、最大深度、层序遍历、BST 验证和网格岛屿数量。练习说明见 `chapters/03-recursion-trees-graphs/exercises/java/tree-graph-01/README.md`。

完成本章后，可以在 **80% Extension** 包 `trees-graphs-advanced` 中学习树与 BST 进阶、堆、Trie、并查集、图的高级算法和回溯。
