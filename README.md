# jd-learning-lab

Personal learning-lab repository: domain learning packs with theory, exercises, trusted tests, and a local platform to serve and verify them.

## Domains

- `domains/rust` — Rust 核心编程
- `domains/datastructure-algo` — 数据结构与算法

## Usage

```bash
npm run lab:start       # start the local dashboard
npm run lab:verify -- --exercise rust/ownership-01
npm run lab:status      # print progress summaries
npm run lab:doctor      # check platform, domains, and tools
```

See [platform/README.md](platform/README.md) for the platform layout, verification flow, and domain pack contract.
