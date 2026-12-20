# linear-01：数组、链表、栈与队列基础

**层级：20% Core（20% 核心）**

## 目标

练习数组原地修改、单链表反转、栈的括号匹配，以及用两个栈实现队列。完成后应能说明每个操作的时间复杂度和需要处理的边界。

## 需要实现

打开 `practice/java/linear-01/src/Solution.java`，保留公开方法签名和嵌套类：

1. `removeDuplicates(int[] nums)`
   输入是非递减数组。原地删除重复元素，使每个元素只出现一次，返回新长度。不要创建新数组返回；测试只检查前 `k` 个位置和返回值。
2. `reverseList(ListNode head)`
   反转单链表，返回新的头节点。空链表返回 `null`。
3. `isValid(String s)`
   判断只包含 `()[]{}` 的字符串是否括号匹配。空字符串返回 `true`。
4. `MyQueue`
   用两个栈实现队列，提供 `push(int x)`、`pop()`、`peek()`、`empty()`。`pop` 和 `peek` 只在队列非空时调用；`empty` 返回队列是否为空。

`ListNode` 和 `MyQueue` 已经放在 `Solution` 内部，测试会通过 `Solution.ListNode` 和 `Solution.MyQueue` 访问。不要修改它们的公开构造方法和方法签名。

## 行为示例

```java
int[] nums = {1, 1, 2};
int k = Solution.removeDuplicates(nums); // 返回 2，nums 前两项为 1, 2

Solution.ListNode head = new Solution.ListNode(1, new Solution.ListNode(2));
Solution.ListNode reversed = Solution.reverseList(head); // 2 -> 1

Solution.MyQueue queue = new Solution.MyQueue();
queue.push(10);
queue.push(20);
queue.pop();              // 返回 10
queue.peek();             // 返回 20
```

## 边界与约定

- 数组可能为空，只有一个元素，或所有元素相同。
- 链表可能为空；不要创建环。
- 括号字符串可能为空，也可能在任意位置出现不匹配或只有左括号。
- `MyQueue` 在多次 `push` 和 `pop` 交替后仍要遵守先进先出。

## 本地验证

在 `practice/java/linear-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

初始代码会抛出未实现异常，测试失败是预期结果。实现后重新运行同一命令。公开测试用于本地反馈，平台的官方验证使用练习目录中的可信测试。

## 提示

- 数组去重使用快慢指针：慢指针维护已保留区间的末尾，快指针扫描原数组。
- 反转链表使用三个引用：前驱、当前和下一个节点，先保存后继再改指针。
- 括号匹配遇到右括号时，先检查栈是否为空。
- 两个栈实现队列时，一个栈负责入队，另一个栈负责出队；需要出队时把入队栈的元素逐个倒入出队栈。
