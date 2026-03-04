# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# 重要规则

在编写任何代码之前，始终先阅读 `memory-bank/@tech-stack.md`。
在编写任何代码之前，始终先阅读 `memory-bank/@shoot-design.md`。
在添加重大功能或完成一个里程碑之后，更新 `memory-bank/@tech-stack.md`。

---

## Project Status

已实现核心玩法的原型阶段。当前包含：玩家移动/瞄准/射击、敌人生成、碰撞检测、UI 显示和 Juice 特效。

## Game Overview

**Project Name (Tentative)**: Arena Rush

**Type**: Top-down shooter / Survival / Arcade

**Platform**: PC (Keyboard + Mouse)

**Single match duration**: 5–15 minutes

## Current Implementation Status

### 已完成功能
- ✅ 玩家移动（WASD）+ 鼠标瞄准
- ✅ 射击系统（点击发射子弹）
- ✅ 敌人系统（边缘生成，向玩家移动）
- ✅ 碰撞检测（子弹击杀敌人，敌人伤害玩家）
- ✅ UI 显示（分数、击杀数、HP、生存时间）
- ✅ Juice 特效（枪口闪光、爆炸粒子、震屏、受伤闪红）

### 待实现功能
- ⬜ 玩家受伤减速
- ⬜ 冲刺/闪避（Shift键，有冷却）
- ⬜ 掉落系统（生命恢复、临时强化）
- ⬜ 波次系统（难度递增）
- ⬜ 进阶敌人类型（远程、高血量、冲锋）
- ⬜ 地形障碍/掩体
- ⬜ 连杀奖励系统

## Core Gameplay Loop

1. Player moves and shoots in a small arena
2. Enemies spawn in waves, increasing in difficulty
3. Kill enemies for score and power-up drops
4. Player dies → show results (survival time, score, kills) → quick restart

## Player Controls

- **WASD**: Movement
- **Mouse**: Aiming
- **Left Click**: Shooting
- **Shift** (optional): Dash/Dodge (with cooldown)

## Key Systems

### Player Stats
- HP (Health) - 当前 100
- Move Speed - 当前 300
- Fire Rate - 当前即时发射
- Damage - 当前子弹伤害通过碰撞销毁敌人

### Enemy Types
- **Basic (Melee)**: Move straight to player, high count, low HP - 已实现
- **Advanced** (expandable): Ranged shooters, tanky slow enemies, charging enemies - 待实现

### Wave System
- Triggered by time or kill count
- Higher waves = more enemies + complex enemy combinations

### Scoring
- Kill enemies: + points
- Combo bonuses (multiple kills in short time)
- Survival time bonus

### Power-ups (Drops)
- Health restore
- Temporary buffs (X seconds):
  - Fire rate boost
  - Damage boost
  - Speed boost

### Arena Design
- Fixed top-down view
- Small enclosed map (one screen size or slightly larger)
- Simple terrain: walls, obstacles, cover blocks
- Clean style, high readability

## Design Pillars

1. **Simple to pick up**
2. **Strong feedback ("Juicy")**
3. **Fast-paced, instant restart on death**
4. **All systems designed for rapid iteration**

## "Juice" (Feel/Feedback) Focus

All actions need strong feedback:
- **Shooting**: Muzzle flash, sound, recoil, screen shake - 已实现枪口闪光和微震
- **Hit**: Red flash, slow effect - 已实现红色闪屏，减速待实现
- **Kill**: Explosion particles, screen shake - 已实现
- **Danger**: Music accelerates - 待实现

## Art Direction

- Minimalist / Low-poly / Flat style
- High contrast colors, clear enemy/ally distinction
- All interactions have immediate feedback

## Tech Stack

**Vite + TypeScript + Phaser 3**

**已安装依赖：**
- vite ^7.3.1
- typescript ^5.9.3
- @types/node ^25.3.3
- phaser ^3.90.0

**项目结构：**
```
game/
├── index.html
├── package.json
├── tsconfig.json
├── src/
│   ├── main.ts              # 游戏入口
│   ├── objects/
│   │   ├── Bullet.ts        # 子弹类
│   │   └── Enemy.ts        # 敌人类
│   └── scenes/
│       └── GameScene.ts     # 主游戏场景
├── memory-bank/
│   ├── @shoot-design.md     # 游戏设计文档
│   └── @tech-stack.md       # 技术栈文档
```

## Future Extensions

- Multi-weapon system
- Talent/passive skill tree
- Multiple arena maps
- Boss waves
- Local or online co-op

## Development Notes

- Prioritize "Juice" (feel/feedback) systems when implementing
- All game systems should be designed for quick iteration
- Start with minimum viable implementation, iterate based on feel

## 运行命令

```bash
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run preview  # 预览生产构建
```
