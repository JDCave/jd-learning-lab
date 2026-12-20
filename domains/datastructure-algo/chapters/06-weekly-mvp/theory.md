# 一周 MVP：学习任务规划器

**层级：20% Core（20% 核心，综合任务）**

## 任务目标

用一周时间完成一个 Java 学习任务规划库 `StudyPlanner`。它把五个核心概念放进同一个流程：

1. 清理已排序任务编号数组中的重复值（C1）。
2. 按主题汇总任务学习时间（C2）。
3. 检查先修依赖并给出拓扑顺序（C3）。
4. 按优先级排序，并用二分统计高优先级任务数量（C4）。
5. 用一维动态规划计算最长连续专注片段（C5）。

这个任务不实现 80% Extension 中的背包、最短路、线段树或 KMP。它只要求把核心概念连接起来，完成一个能在本地测试的库。

## 七天里程碑

| 天数 | 工作 | 完成标志 |
|---|---|---|
| 第 1 天 | 阅读 README，列出输入、输出和边界 | 能用自己的话说明每个方法的约定和空输入结果 |
| 第 2 天 | 完成 `compactSortedIds` | 已排序数组去重后，前 k 个位置正确，函数返回 k |
| 第 3 天 | 完成 `totalMinutesByTopic` | 同一主题的分钟数正确累加，空任务数组返回空映射 |
| 第 4 天 | 完成 `dependencyOrder` | 先修任务出现在后续任务之前；环和未知依赖返回空列表 |
| 第 5 天 | 完成 `sortForPlanning` 和 `countWithPriorityAtLeast` | 排序规则正确，二分计数覆盖边界 |
| 第 6 天 | 完成 `bestFocusStreak` | 全负数、空数组和连续正数都符合约定 |
| 第 7 天 | 整合、运行测试、记录错误 | 所有公开测试通过，能解释每个方法的状态和边界 |

## 方法之间的数据流

`Task.id` 是任务编号，`Task.prerequisites` 保存必须先完成的任务编号。规划器的工作流是：

```text
任务数组
  ├─ compactSortedIds      清理编号（C1）
  ├─ totalMinutesByTopic   主题汇总（C2）
  ├─ dependencyOrder       依赖顺序（C3）
  ├─ sortForPlanning       优先级排序（C4）
  │    └─ countWithPriorityAtLeast  二分计数（C4）
  └─ bestFocusStreak       连续专注片段（C5）
```

这些方法各自独立，但共享同一个 `Task` 类型和编号约定。先完成基础方法，再在第七天把它们放进一个演示 `main` 方法或测试入口，检查组合后是否仍然正确。

## 实现建议

- 排序方法先复制输入数组，再对副本排序，避免修改调用方传入的数组。
- 依赖顺序可以使用 DFS 的三色标记（未访问、访问中、已完成）；遇到访问中的节点说明存在环。
- 主题汇总使用 `HashMap<String, Integer>`；主题为 `null` 时按空字符串处理，或在 README 中明确约定并保持一致。
- 二分计数要求输入已经按优先级降序排列。调用方没有排序时，不要假设数组有序。
- 连续专注片段的空数组返回 0；全部为负数时也返回 0，表示可以选择不安排任何天。

## 验证

练习位于 `practice/java/mvp-study-planner/`。完成实现后运行：

```bash
javac --release 17 -encoding UTF-8 -d out src/Solution.java tests/TestMain.java
java -cp out TestMain
```

公开测试覆盖主要路径和边界；平台的官方验证使用练习目录中的可信测试。可信测试通过前，不要把任务标记为完成。完成 MVP 后，再按需要进入 **80% Extension** 章节。
