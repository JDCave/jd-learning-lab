# stack-queue-advanced-01：表达式求值、路径简化与循环队列

**层级：80% Extension（80% 扩展）**

## 目标

用栈保存表达式操作数和路径分段，用数组和取模实现循环队列。完成后应能说明操作数顺序、栈的弹出条件和队列空满判断。

## 需要实现

打开 `practice/java/stack-queue-advanced-01/src/Solution.java`：

1. `evalRPN(String[] tokens)`
   计算逆波兰表达式。合法运算符为 `+ - * /`，除法向零截断。保证表达式合法。
2. `simplifyPath(String path)`
   把绝对 Unix 路径简化为规范形式：多个斜杠视为一个，去掉 `.`，`..` 回到上一级，根目录的 `..` 忽略，结果以 `/` 开头且不以 `/` 结尾（根目录除外）。
3. `MyCircularQueue`
   构造方法接收容量 `k`，实现 `enQueue(int value)`、`deQueue()`、`Front()`、`Rear()`、`isEmpty()`、`isFull()`。队满时入队返回 `false`，队空时出队返回 `false`；`Front`/`Rear` 在非空时返回对应值。

## 行为示例

```java
Solution.evalRPN(new String[]{"2", "1", "+", "3", "*"}); // 9
Solution.simplifyPath("/a/./b/../../c/");                // "/c"

Solution.MyCircularQueue queue = new Solution.MyCircularQueue(3);
queue.enQueue(1); // true
queue.enQueue(2); // true
queue.enQueue(3); // true
queue.enQueue(4); // false，已满
queue.Rear();     // 3
```

## 边界与约定

- 逆波兰表达式的操作数可能是负数；除法和减法要先弹出右操作数，再弹出左操作数。
- 路径 `/` 返回 `/`，`/../` 返回 `/`，连续斜杠和结尾斜杠都要正确处理。
- 循环队列容量可能为 1；需要区分空和满，不能只靠 `head == tail`。
- `Front`/`Rear` 在空队列上的行为未定义，测试只会在非空时调用。

## 本地验证

在 `practice/java/stack-queue-advanced-01/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

## 提示

- 逆波兰表达式遇到数字就入栈，遇到运算符弹出两个数字。
- 简化路径按 `/` 切分，遇到 `..` 时从栈顶弹出目录，最后用 `/` 连接。
- 循环队列可以维护 `head`、`size` 和容量；入队下标是 `(head + size) % capacity`，队尾是 `(head + size - 1) % capacity`。
