# Home-Assistant — 智能家居系统

面向老人的智能家居 + 健康监护 + 移动机器人 + 数字孪生平台。

## 项目定位

方便老人生活，监控健康与安全，提供情感陪伴。高度可定制、本地化优先、智能化调度。

## 项目结构

```
Home-Assistant/
├── hardware/           # 自研硬件设计
├── ha-config/         # Home Assistant 配置
├── digital-twin/      # 数字孪生可视化平台
├── robot/             # 移动机器人底盘与控制
├── services/          # 后端服务
│   ├── health-monitor/   # 健康数据采集与预警
│   ├── medication-reminder/ # 用药提醒
│   └── voice-assistant/  # 语音交互增强
├── docs/              # 文档
└── scripts/           # 部署与维护脚本
```
