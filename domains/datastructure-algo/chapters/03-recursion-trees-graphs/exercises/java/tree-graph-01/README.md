# tree-graph-01：二叉树遍历、BST 验证与网格搜索

**层级：20% Core（20% 核心）**

## 目标

区分递归遍历、层序遍历和网格搜索，并为树和图问题写出明确的终止条件与访问标记。

## 需要实现

打开 `practice/java/tree-graph-01/src/Solution.java`：

1. `preorderTraversal(TreeNode root)`
   返回二叉树前序遍历的节点值列表。空树返回空列表。
2. `maxDepth(TreeNode root)`
   返回二叉树最大深度，空树深度为 0。
3. `levelOrder(TreeNode root)`
   返回层序遍历结果，每一层作为一个列表。空树返回空列表。
4. `isValidBST(TreeNode root)`
   判断二叉树是否为二叉搜索树：左子树所有节点值严格小于根，右子树所有节点值严格大于根。空树视为有效。
5. `numIslands(char[][] grid)`
   统计由字符 `'1'` 组成的岛屿数量，岛屿由上下左右相邻的陆地连接。可以原地修改输入网格。

## 行为示例

```java
// 树：1 -> 右孩子 2 -> 左孩子 3
// 前序遍历返回 [1, 2, 3]
// 层序遍历返回 [[1], [2], [3]]

char[][] grid = {
    {'1', '1', '0'},
    {'0', '1', '0'},
    {'0', '0', '1'}
};
Solution.numIslands(grid); // 2
```

## 边界与约定

- 树节点值可能是 `Integer.MIN_VALUE` 或 `Integer.MAX_VALUE`，验证 BST 时不要用 `Integer.MIN_VALUE`/`MAX_VALUE` 作为简单哨兵；应使用 `long` 或中序遍历。
- 二叉树可能为空、只有根节点或退化成链表。
- 网格可能为空、全为水、全为陆地或包含多个分离岛屿。
- 递归调用前先判断空节点或越界位置。

## 本地验证

在 `practice/java/tree-graph-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 前序遍历按“当前节点、左子树、右子树”的顺序处理。
- 层序遍历用 `ArrayDeque` 作为队列，每轮先记录当前队列大小，只处理这一层。
- 验证 BST 可以传递上下界，也可以中序遍历并检查结果严格递增。
- 岛屿搜索进入陆地后立即把它改成 `'0'`，避免重复访问。
