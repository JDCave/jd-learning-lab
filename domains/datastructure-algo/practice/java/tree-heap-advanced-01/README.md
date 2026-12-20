# tree-heap-advanced-01：树与 BST 进阶、Top K 与堆

**层级：80% Extension（80% 扩展）**

## 目标

练习树形递归的返回值设计、BST 中序遍历的顺序性质，以及用 `PriorityQueue` 维护 Top K。

## 需要实现

打开 `practice/java/tree-heap-advanced-01/src/Solution.java`：

1. `buildTree(int[] preorder, int[] inorder)`
   从前序遍历和中序遍历构造二叉树。节点值互不相同；空数组返回 `null`。
2. `diameterOfBinaryTree(TreeNode root)`
   返回二叉树直径，即任意两个节点之间最长路径的边数。空树直径为 0。
3. `kthSmallest(TreeNode root, int k)`
   返回 BST 中第 k 小的节点值。`k` 从 1 开始，保证有效。
4. `findKthLargest(int[] nums, int k)`
   返回数组中第 k 大的元素。`k` 从 1 开始。
5. `topKFrequent(int[] nums, int k)`
   返回出现频率最高的 k 个元素。结果顺序不限。

## 行为示例

```java
int[] preorder = {3, 9, 20, 15, 7};
int[] inorder = {9, 3, 15, 20, 7};
Solution.buildTree(preorder, inorder); // 3 的左孩子 9，右孩子 20

Solution.diameterOfBinaryTree(tree); // [1,2,3,4,5] 的直径为 3
Solution.findKthLargest(new int[]{3, 2, 1, 5, 6, 4}, 2); // 5
Solution.topKFrequent(new int[]{1, 1, 1, 2, 2, 3}, 2);   // {1, 2}，顺序不限
```

## 边界与约定

- 构造二叉树时，左子树和右子树的节点数量由中序数组决定；不要只按前序数组递归。
- 树的直径可能经过根，也可能完全在某个子树中。
- 第 k 大可以使用最小堆保存 k 个元素，也可以用快速选择；本练习允许任意正确实现。
- Top K 频率题不能对频率排序后返回前 k 个值而忽略重复键。

## 本地验证

在 `practice/java/tree-heap-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 构造二叉树时用 `HashMap<Integer, Integer>` 保存中序下标，根在前序中依次出现。
- 求直径时，递归函数返回“以当前节点为起点的最长向下路径”，并在每个节点更新全局直径。
- BST 第 k 小使用中序遍历；每访问一个节点就把计数减一。
- Top K 频率先用 `HashMap` 计数，再用最小堆保留频率最大的 k 个键。
