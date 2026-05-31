# CareLink 项目迁移指南

## 当前状态

- HA Docker 已部署并运行（容器名: homeassistant，镜像: ghcr.io/home-assistant/home-assistant:stable）
- HA 数据目录: `/home/zsq-508/homeassistant/config/`（包含 HACS、配置、数据库）
- Tailscale 已用 snap 安装，服务器 IP: `100.95.56.53`
- 小米设备**尚未接入**
- 所有项目文档已推送至 `github.com/zhangshuaiqing/CareLink.git`

## 在新设备上恢复的步骤

### 1. 安装 Docker

```bash
# Ubuntu
sudo apt update && sudo apt install docker.io docker-compose-v2
sudo usermod -aG docker $USER
# 重新登录使组生效
```

### 2. 安装 Tailscale（用 snap）

```bash
sudo snap install tailscale
sudo tailscale up
# 浏览器登录你的 Tailscale 账号
```

### 3. 拉取代码

```bash
git clone git@github.com:zhangshuaiqing/CareLink.git ~/carelink
```

### 4. 恢复 HA 配置

将旧设备上的 config 目录复制到新设备（两种方式）：

**方式一：scp（旧设备还在时）**
```bash
# 在新设备上执行
scp -r user@旧设备IP:/home/zsq-508/homeassistant/config/ ~/carelink/config/
```

**方式二：从备份恢复（旧设备已下线）**
```bash
# 如果你之前备份了 config/ 目录的压缩包
tar -xzf backup-config.tar.gz -C ~/carelink/
```

### 5. 创建 docker-compose.yml

```bash
cat > ~/carelink/docker-compose.yml << 'EOF'
version: '3.8'
services:
  homeassistant:
    container_name: homeassistant
    image: ghcr.io/home-assistant/home-assistant:stable
    restart: unless-stopped
    network_mode: host
    volumes:
      - ./config:/config
      - /etc/localtime:/etc/localtime:ro
      - /run/dbus:/run/dbus:ro
    environment:
      - TZ=Asia/Shanghai
EOF
```

### 6. 启动 HA

```bash
cd ~/carelink
docker compose up -d
# 等 1-2 分钟，访问 http://新设备IP:8123
```

HA 会使用恢复的 config/ 目录，之前的配置、集成都还在。

### 7. 后续工作

- 接入小米设备（Phase 1 未完成项）：在 HA 界面装 Xiaomi MiOT Auto 集成，输入小米账号
- 按路线图逐步推进后续阶段
