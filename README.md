# 坦克大战 (Tank Battle)

一个使用 HTML5 Canvas 和原生 JavaScript 制作的经典坦克大战游戏，致敬 FC 平台的《Battle City》。

## 🎮 在线试玩

直接在浏览器中打开 `index.html` 即可开始游戏。

## 🕹️ 操作说明

| 按键 | 功能 |
|------|------|
| `W` / `↑` | 向上移动 |
| `S` / `↓` | 向下移动 |
| `A` / `←` | 向左移动 |
| `D` / `→` | 向右移动 |
| `J` / `空格` | 射击 |

## 🎯 游戏目标

- 消灭所有敌方坦克
- **保护你的基地**（底部的金色鹰形图标）
- 基地被摧毁或生命耗尽则游戏结束

## 🏆 计分规则

| 敌人类型 | 分数 |
|---------|------|
| 普通坦克 (灰色) | 100 |
| 快速坦克 (蓝色) | 200 |
| 重型坦克 (红色) | 400 |

## 📁 文件结构

```
tank-battle/
├── index.html        # 游戏主页面
├── css/style.css     # 页面样式
├── js/
│   ├── main.js       # 入口与事件绑定
│   ├── game.js       # 游戏主循环与状态管理
│   ├── tank.js       # 坦克类（玩家与敌人）
│   ├── enemy.js      # 敌人 AI 与生成逻辑
│   ├── bullet.js     # 子弹与碰撞检测
│   ├── map.js        # 地图加载与渲染
│   ├── particle.js   # 爆炸粒子特效
│   └── audio.js      # Web Audio API 音效
└── README.md
```

## 🚀 本地运行

无需构建工具，无需安装依赖！

```bash
# 方式一：直接双击打开 index.html

# 方式二：使用本地服务器（推荐）
npx serve .
# 或
python -m http.server 8080
```

## 🛠️ 技术栈

- **HTML5 Canvas** - 2D 渲染
- **原生 JavaScript (ES6)** - 无框架依赖
- **Web Audio API** - 合成音效

## 📜 开源协议

MIT License
