# design-cache-advanced-01：LRU 缓存与最小栈

**层级：80% Extension（80% 扩展）**

## 目标

把哈希映射、链表或辅助栈组合起来，完成两个需要维护额外状态的设计类题目。

## 需要实现

打开 `practice/java/design-cache-advanced-01/src/Solution.java`：

1. `LRUCache`
   构造方法接收正整数容量。实现 `get(int key)`（不存在返回 -1）和 `put(int key, int value)`。`get` 和 `put` 都算一次访问；超出容量时淘汰最久未使用的键。
2. `MinStack`
   实现 `push(int val)`、`pop()`、`top()`、`getMin()`。`pop`、`top`、`getMin` 只在栈非空时调用。`getMin` 的时间复杂度应为 O(1)。

## 行为示例

```java
Solution.LRUCache cache = new Solution.LRUCache(2);
cache.put(1, 1);
cache.put(2, 2);
cache.get(1);    // 1，键 1 变为最近使用
cache.put(3, 3); // 淘汰键 2
cache.get(2);    // -1

Solution.MinStack stack = new Solution.MinStack();
stack.push(-2);
stack.push(0);
stack.push(-3);
stack.getMin();  // -3
stack.pop();
stack.top();     // 0
stack.getMin();  // -2
```

## 边界与约定

- LRU 容量为 1 时，每次写入新键都会淘汰旧键；更新已存在的键不应触发淘汰。
- `get` 命中时必须更新访问顺序；未命中不应改变顺序。
- MinStack 中可能有重复最小值；弹出一个最小值后，辅助结构仍需给出当前最小值。

## 本地验证

在 `practice/java/design-cache-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- LRU 可以用 `HashMap` 加双向链表；也可以先了解 `LinkedHashMap` 的访问顺序模式，再思考如何手写双向链表。
- `get` 命中后要移动到最近使用位置，`put` 更新已有键也要移动。
- MinStack 使用一个辅助栈保存“当前栈以及之前所有元素中的最小值”。
