# 从扣子编程环境拉取代码到本机指南

## 📌 当前情况

你的代码在扣子编程环境中，并且已经关联了 GitHub 仓库：
- **仓库地址**: https://github.com/PascalMing/english-learning-miniapp.git
- **当前问题**: 由于二次鉴权，最新的更改可能没有成功推送到 GitHub

## 🚀 解决方案

### 方案 1: 从 GitHub 拉取（推荐尝试）

如果之前有成功推送到 GitHub 的记录，可以直接从 GitHub 拉取：

#### Windows 用户

```bash
# 1. 安装 Git
# 下载地址: https://git-scm.com/download/win

# 2. 打开 Git Bash 或命令提示符

# 3. 创建本地文件夹
mkdir english-learning-miniapp
cd english-learning-miniapp

# 4. 克隆仓库
git clone https://github.com/PascalMing/english-learning-miniapp.git .

# 或者使用 SSH（如果已配置）
# git clone git@github.com:PascalMing/english-learning-miniapp.git .
```

#### macOS 用户

```bash
# 1. 打开终端

# 2. 安装 Git（如果还没有）
# macOS 通常已预装 Git，如果没有：
# brew install git

# 3. 创建本地文件夹
mkdir english-learning-miniapp
cd english-learning-miniapp

# 4. 克隆仓库
git clone https://github.com/PascalMing/english-learning-miniapp.git .
```

#### Linux 用户

```bash
# 1. 打开终端

# 2. 安装 Git（如果还没有）
# Ubuntu/Debian: sudo apt-get install git
# CentOS/RHEL: sudo yum install git

# 3. 创建本地文件夹
mkdir english-learning-miniapp
cd english-learning-miniapp

# 4. 克隆仓库
git clone https://github.com/PascalMing/english-learning-miniapp.git .
```

### 方案 2: 手动导出代码（备选）

如果 GitHub 上的代码是旧的，需要在扣子编程环境中手动导出：

#### 方法 A: 使用扣子编程的下载功能

1. 在扣子编程环境中，找到项目目录
2. 如果有"下载"或"导出"按钮，点击下载整个项目
3. 下载后解压到本地

#### 方法 B: 手动复制文件

1. 在扣子编程环境中，使用文件管理器
2. 选中所有项目文件（除了 `node_modules`、`dist` 等）
3. 打包压缩
4. 下载到本地

#### 方法 C: 使用 Git 导出

在扣子编程环境中执行：

```bash
# 导出项目文件到压缩包
git archive --format=zip --output=project.zip HEAD

# 下载 project.zip 文件到本地
```

### 方案 3: 通过 Git 推送到其他平台

如果 GitHub 推送有问题，可以推送到其他代码托管平台：

#### Gitee（码云）- 国内访问速度快

```bash
# 1. 在 Gitee 创建仓库
# 访问: https://gitee.com/

# 2. 添加远程仓库
git remote add gitee https://gitee.com/YOUR_USERNAME/english-learning-miniapp.git

# 3. 推送到 Gitee
git push -u gitee main

# 4. 在本地从 Gitee 克隆
git clone https://gitee.com/YOUR_USERNAME/english-learning-miniapp.git
```

#### GitLab

```bash
# 1. 在 GitLab 创建仓库
# 访问: https://gitlab.com/

# 2. 添加远程仓库
git remote add gitlab https://gitlab.com/YOUR_USERNAME/english-learning-miniapp.git

# 3. 推送到 GitLab
git push -u gitlab main

# 4. 在本地从 GitLab 克隆
git clone https://gitlab.com/YOUR_USERNAME/english-learning-miniapp.git
```

## 🔄 拉取后更新代码

如果之前已经克隆过，需要更新到最新版本：

```bash
# 进入项目目录
cd english-learning-miniapp

# 拉取最新代码
git pull origin main

# 或者使用 SSH
# git pull git@github.com:PascalMing/english-learning-miniapp.git main
```

## 📦 拉取后的步骤

### 1. 安装依赖

```bash
# 安装 pnpm（如果还没有）
npm install -g pnpm

# 安装项目依赖
pnpm install
```

### 2. 配置环境变量

```bash
# 复制环境变量示例
cp .env.production.example .env.production

# 编辑配置文件
# Windows: notepad .env.production
# macOS/Linux: nano .env.production
```

### 3. 启动项目

```bash
# 启动开发环境
pnpm dev
```

## 🔧 解决 GitHub 推送问题

如果以后想要推送到 GitHub，可以解决二次鉴权问题：

### 方法 1: 使用 SSH 密钥

```bash
# 1. 生成 SSH 密钥
ssh-keygen -t ed25519 -C "your_email@example.com"

# 2. 复制公钥
# Windows: cat ~/.ssh/id_ed25519.pub
# macOS/Linux: cat ~/.ssh/id_ed25519.pub

# 3. 在 GitHub 添加 SSH 密钥
# GitHub Settings -> SSH and GPG keys -> New SSH key

# 4. 修改远程仓库为 SSH
git remote set-url origin git@github.com:PascalMing/english-learning-miniapp.git

# 5. 测试连接
ssh -T git@github.com

# 6. 推送代码
git push origin main
```

### 方法 2: 使用 Personal Access Token

```bash
# 1. 在 GitHub 生成 Token
# Settings -> Developer settings -> Personal access tokens -> Generate new token

# 2. 使用 Token 推送（替换 YOUR_TOKEN）
git push https://YOUR_TOKEN@github.com/PascalMing/english-learning-miniapp.git main
```

### 方法 3: 使用 Git Credential Manager

```bash
# Windows（已安装 Git 会自带）
git config --global credential.helper manager-core

# macOS
git config --global credential.helper osxkeychain

# Linux
git config --global credential.helper store

# 推送时会提示输入用户名和密码（输入 Token）
git push origin main
```

## 📋 检查清单

拉取代码前确认：

- [ ] 已安装 Git
- [ ] 已创建本地文件夹
- [ ] 知道 GitHub 仓库地址
- [ ] 知道 Git 克隆命令

拉取代码后确认：

- [ ] 代码已成功克隆到本地
- [ ] 依赖已安装（`pnpm install`）
- [ ] 环境变量已配置
- [ ] 项目可以正常启动（`pnpm dev`）

## 🐛 常见问题

### Q1: 提示 "fatal: destination path already exists"

**解决：**
```bash
# 方式 1: 删除现有目录后重新克隆
rm -rf english-learning-miniapp
git clone https://github.com/PascalMing/english-learning-miniapp.git

# 方式 2: 进入目录拉取
cd english-learning-miniapp
git pull origin main
```

### Q2: 提示 "Permission denied (publickey)"

**解决：**
```bash
# 1. 生成 SSH 密钥
ssh-keygen -t ed25519 -C "your_email@example.com"

# 2. 在 GitHub 添加 SSH 密钥
# 访问: https://github.com/settings/keys

# 3. 测试连接
ssh -T git@github.com

# 4. 修改远程仓库为 SSH
git remote set-url origin git@github.com:PascalMing/english-learning-miniapp.git

# 5. 重新克隆
git clone git@github.com:PascalMing/english-learning-miniapp.git
```

### Q3: 提示 "fatal: unable to access"

**解决：**
```bash
# 检查网络连接
ping github.com

# 如果网络有问题，使用镜像站点
# Gitee 镜像
git clone https://gitee.com/mirrors/english-learning-miniapp.git

# 或者使用代理
git config --global http.proxy http://127.0.0.1:7890
git config --global https.proxy https://127.0.0.1:7890
```

### Q4: 克隆后缺少文件

**原因：** GitHub 上的代码可能不是最新的

**解决：**
- 使用方案 2（手动导出）
- 或者解决 GitHub 推送问题后重新推送

## 📊 查看仓库信息

### 在扣子编程环境中查看

```bash
# 查看远程仓库
git remote -v

# 查看分支
git branch -a

# 查看提交历史
git log --oneline -10

# 查看文件列表
git ls-tree --name-only -r HEAD
```

### 在 GitHub 网站上查看

访问：https://github.com/PascalMing/english-learning-miniapp

可以查看：
- 📁 文件结构
- 📝 提交历史
- 🔢 代码统计
- 🌟 Stars 和 Forks

## 🎯 推荐方案

根据你的情况，我推荐：

### 如果 GitHub 上有之前的代码（即使不是最新的）

1. **先从 GitHub 克隆**
   ```bash
   git clone https://github.com/PascalMing/english-learning-miniapp.git
   cd english-learning-miniapp
   ```

2. **从扣子环境导出最新代码**
   - 导出项目文件
   - 覆盖本地文件（保留 `.git` 目录）

3. **提交并推送**
   ```bash
   git add .
   git commit -m "update: 更新到扣子环境的最新代码"
   git push origin main
   ```

### 如果 GitHub 上完全是空的

1. **在扣子环境推送到 Gitee**（国内访问快）
   ```bash
   git remote add gitee https://gitee.com/YOUR_USERNAME/english-learning-miniapp.git
   git push -u gitee main
   ```

2. **在本地从 Gitee 克隆**
   ```bash
   git clone https://gitee.com/YOUR_USERNAME/english-learning-miniapp.git
   ```

3. **以后再解决 GitHub 推送问题**

## 📞 获取帮助

如果遇到问题：

1. 查看 Git 官方文档: https://git-scm.com/doc
2. 查看 GitHub 帮助文档: https://docs.github.com/
3. 查看 Gitee 帮助文档: https://gitee.com/help

## 🎉 开始拉取

现在你可以开始拉取代码了！

**最简单的方式：**
```bash
git clone https://github.com/PascalMing/english-learning-miniapp.git
```

**祝你顺利！** 🚀
