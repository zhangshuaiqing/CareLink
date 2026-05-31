# Phase 1 — HA Docker 部署与设备接入指南

部署目标：老家迷你主机 N100，Ubuntu 22.04，Docker 部署 HA Core。

## 一、前置条件

- Docker + Docker Compose 已安装
- 迷你主机已装好 Ubuntu 22.04（或任何 Linux 发行版）
- 迷你主机在老家连接到家庭网络（能访问互联网）

## 二、部署 HA

### 2.1 创建项目目录

```bash
mkdir -p ~/homeassistant/config
cd ~/homeassistant
```

### 2.2 创建 docker-compose.yml

```yaml
# ~/homeassistant/docker-compose.yml
version: '3.8'
services:
  homeassistant:
    container_name: homeassistant
    image: ghcr.io/home-assistant/home-assistant:stable
    restart: unless-stopped
    # host 网络模式是关键，否则无法发现 mDNS 设备（小米/ESPHome 等）
    network_mode: host
    volumes:
      - ./config:/config
      - /etc/localtime:/etc/localtime:ro
      - /run/dbus:/run/dbus:ro  # 蓝牙设备需要
    environment:
      - TZ=Asia/Shanghai
```

### 2.3 启动 HA

```bash
cd ~/homeassistant
docker compose up -d
```

首次启动会拉取镜像并初始化，等 1-2 分钟后访问 `http://<迷你主机IP>:8123` 即可看到 HA 界面。

### 2.4 首次设置

1. 打开浏览器访问 `http://<迷你主机IP>:8123`
2. 创建管理员账号（用户名/密码）
3. 设置家庭名称、时区（Asia/Shanghai）、单位制（公制）
4. HA 会自动扫描本地网络设备

### 2.5 创建基础配置文件

```bash
# ~/homeassistant/config/configuration.yaml
# 如果文件已存在，追加内容即可
cat >> ~/homeassistant/config/configuration.yaml << 'EOF'

# 日志配置（调试用，后续可调低等级）
logger:
  default: info

# 允许 Tailscale 反向代理
http:
  use_x_forwarded_for: true
  trusted_proxies:
    - 127.0.0.1
    - ::1
    - 100.64.0.0/10  # Tailscale 子网
EOF
```

然后重启 HA：

```bash
docker compose restart
```

---

## 三、接入现有米家设备

### 3.1 安装 HACS（Home Assistant Community Store）

HACS 是 HA 的插件市场，用来安装小米集成等第三方组件。

```bash
cd ~/homeassistant
docker exec -it homeassistant wget -O - https://get.hacs.xyz | bash -
docker compose restart
```

或在 HA 界面中：
1. 左侧菜单 → 设置 → 加载项 → 商店
2. 如果没看到 HACS，手动安装方式：

```bash
# 手动安装 HACS
cd ~/homeassistant/config
mkdir -p custom_components
wget https://github.com/hacs/integration/releases/latest/download/hacs.zip
unzip hacs.zip -d custom_components/hacs
rm hacs.zip
docker compose restart
```

### 3.2 安装 Xiaomi MiOT Auto 集成

```bash
cd ~/homeassistant/config
mkdir -p custom_components
git clone https://github.com/ha0y/xiaomi_miot_auto.git custom_components/xiaomi_miot_auto
docker compose restart
```

### 3.3 配置小米集成

1. HA 界面 → 设置 → 设备与服务 → 添加集成
2. 搜索 "Xiaomi MiOT Auto"
3. 输入你的小米账号和密码（米家 APP 的账号）
4. 选择要接入的设备（小爱音箱、摄像头、盒子、血压计等）
5. 确认设备状态为"可用"

**注意**：
- 小米集成走的是云端 API，需要迷你主机能上网
- 如果设备没有出现，先在米家 APP 中确认设备正常
- 摄像头可能需要额外配置 RTSP 流（部分型号不支持）

### 3.4 验证设备接入

HA 界面 → 概览，应该能看到已接入的设备列表。点击每个设备查看状态是否正常。

---

## 四、安装 Tailscale 远程访问

### 方案一：宿主机安装（推荐，简单）

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

会输出一个链接，在浏览器中打开并登录你的 Tailscale 账号。

之后你在任何设备上（手机/工作站）也装上 Tailscale 并登录同一账号，就能通过 `http://homeassistant:8123` 或 Tailscale 分配的 IP 访问老家 HA。

### 方案二：Docker 边车容器（更整洁，适合不想污染宿主机）

在 docker-compose.yml 中新增：

```yaml
  tailscale:
    container_name: tailscale
    image: tailscale/tailscale:stable
    restart: unless-stopped
    network_mode: host
    cap_add:
      - NET_ADMIN
      - NET_RAW
    volumes:
      - ./tailscale-data:/var/lib/tailscale
      - /dev/net/tun:/dev/net/tun
    environment:
      - TS_HOSTNAME=homeassistant
      - TS_STATE_DIR=/var/lib/tailscale
    command: tailscaled
```

启动并认证：

```bash
docker compose up -d tailscale
docker logs tailscale  # 查看认证链接
```

---

## 五、备份策略

### 定期手动备份

```bash
# 停服备份（推荐，保证一致性）
docker stop homeassistant
cd ~/homeassistant
tar -czf backup-$(date +%Y%m%d).tar.gz config/
docker start homeassistant

# 保留最近 30 天的备份
ls -t backup-*.tar.gz | tail -n +31 | xargs rm -f
```

### 自动备份脚本

```bash
# ~/homeassistant/backup.sh
#!/bin/bash
cd ~/homeassistant
docker stop homeassistant
tar -czf backups/backup-$(date +%Y%m%d-%H%M%S).tar.gz config/
docker start homeassistant
# 保留最近 30 天
ls -t backups/backup-*.tar.gz | tail -n +31 | xargs rm -f
```

添加到 crontab：

```bash
chmod +x ~/homeassistant/backup.sh
(crontab -l 2>/dev/null; echo "0 3 * * 0 ~/homeassistant/backup.sh") | crontab -
# 每周日凌晨 3 点自动备份
```

---

## 六、设备接入后验证清单

部署完成后逐项确认：

- [ ] HA Web 界面能正常打开
- [ ] 小爱音箱显示在线
- [ ] 小米摄像头画面能显示（可能需要 RTSP 配置）
- [ ] 小米盒子能被控制
- [ ] 小米血压计数据能读取
- [ ] Tailscale 远程连接成功
- [ ] 手机 HA Companion App 能收到通知

---

## 常见问题

**Q: HA 启动后页面无法访问？**
```bash
docker logs homeassistant  # 查看日志
```
常见原因：端口被占用、首次初始化时间长（等 2-3 分钟）

**Q: 小米设备找不到？**
确认网络模式为 `host`（不是 bridge），小米账号在米家 APP 中能正常使用

**Q: 摄像头没有画面？**
在米家 APP 中确认摄像头支持 RTSP，部分型号需要在米家 APP 中开启 RTSP 开关

**Q: Tailscale 连不上？**
```bash
tailscale status  # 检查状态
```
确认所有设备登录了同一个 Tailscale 账号
