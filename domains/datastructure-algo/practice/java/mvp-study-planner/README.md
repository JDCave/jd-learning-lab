# mvp-study-planner：一周 MVP 学习任务规划器

**层级：20% Core（20% 核心，综合任务）**

## 目标

在七天内实现 `StudyPlanner`。它把五个核心概念组合成一个可测试的任务规划库，不依赖第三方库，也不使用 80% Extension 中的背包、最短路径或高级索引结构。

## 需要实现

打开 `practice/java/mvp-study-planner/src/Solution.java`，保留 `Task` 和公开方法签名。

### 1. `compactSortedIds(int[] ids)`（C1）

`ids` 是非递减整数数组。原地删除重复编号，返回不重复元素的数量。空数组返回 0。测试只检查数组前 `n` 个位置和返回值。

### 2. `totalMinutesByTopic(Task[] tasks)`（C2）

返回“主题到总分钟数”的映射。主题为 `null` 时按空字符串 `""` 处理。`tasks` 为空或为 `null` 时返回空映射。

### 3. `dependencyOrder(Task[] tasks)`（C3）

返回一个合法的执行顺序，列表中每个任务都排在它所有先修任务之后。规则：

- `Task.prerequisites` 保存先修任务的编号。
- 任务编号必须唯一；出现重复编号、未知先修编号或依赖环时返回空列表。
- `tasks` 为空或为 `null` 时返回空列表。
- 返回顺序不要求与输入顺序相同。

### 4. `sortForPlanning(Task[] tasks)`（C4）

返回一个新数组，按以下规则排序，不修改输入数组：

1. `priority` 从大到小；
2. `priority` 相同时，`minutes` 从小到大；
3. 前两项都相同时，`id` 从小到大。

### 5. `countWithPriorityAtLeast(Task[] sortedTasks, int threshold)`（C4）

输入已经按优先级从大到小排列。使用二分查找返回优先级大于或等于 `threshold` 的任务数量。空数组或 `null` 返回 0。

### 6. `bestFocusStreak(int[] dailyMinutes)`（C5）

返回一段时间内最长连续专注片段的总分钟数。允许选择不安排任何一天，因此空数组、全负数或全 0 返回 0。数组元素可以为正、负或 0。

## 行为示例

```java
Solution.Task[] tasks = {
    new Solution.Task(1, "array", 30, 3),
    new Solution.Task(2, "hash", 20, 2, 1),
    new Solution.Task(3, "array", 15, 1, 2)
};
Solution.totalMinutesByTopic(tasks);   // {array=45, hash=20}
Solution.dependencyOrder(tasks);        // 包含 1, 2, 3 的合法顺序
Solution.sortForPlanning(tasks);        // 按 priority、minutes、id 排序
Solution.bestFocusStreak(new int[]{0, 3, 0, 5, 0}); // 8
```

## 七天里程碑

1. 第 1 天：读完约定，写出每个方法的输入、输出和边界。
2. 第 2 天：完成 `compactSortedIds`。
3. 第 3 天：完成 `totalMinutesByTopic`。
4. 第 4 天：完成 `dependencyOrder`，先测试无环、环和未知依赖。
5. 第 5 天：完成 `sortForPlanning` 和 `countWithPriorityAtLeast`。
6. 第 6 天：完成 `bestFocusStreak`，测试全负数和空数组。
7. 第 7 天：运行全部测试，记录每个方法的状态和边界，检查是否修改输入数组。

## 本地验证

在 `practice/java/mvp-study-planner/` 运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

初始代码会抛出未实现异常。完成实现后重新运行。公开测试提供本地反馈；平台官方验证使用练习目录中的可信测试。

## 提示

- 去重数组使用快慢指针，不要创建新数组作为返回值。
- 主题汇总使用 `HashMap<String, Integer>` 和 `getOrDefault`。
- 依赖顺序可以使用 DFS 三色标记，或使用入度加队列的拓扑排序。
- 排序前复制数组，既保留输入，也避免调用方误以为数组已经排序。
- 二分计数时，最后一个满足 `priority >= threshold` 的位置就是答案边界。
- 连续专注片段使用 Kadane 算法，每个位置选择“接上之前的片段”或“从当前位置重新开始”，并与 0 比较。
