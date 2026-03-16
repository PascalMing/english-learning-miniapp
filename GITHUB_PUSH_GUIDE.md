# GitHub 代码推送指南

## 🚀 快速推送步骤

### 1. 创建 GitHub 仓库

1. 访问 [GitHub](https://github.com/)
2. 点击右上角 "+" 按钮
3. 选择 "New repository"
4. 填写仓库信息：
   - **Repository name**: `english-learning-miniapp`（或你喜欢的名称）
   - **Description**: 小学英语学习小程序 - 基于 Taro 框架开发
   - **Visibility**: 选择 `Public` 或 `Private`（私有需要付费）
   - 勾选 "Add a README file"（可选）
   - 勾选 "Add .gitignore"（选择 Node）
   - 勾选 "Choose a license"（推荐 MIT）
5. 点击 "Create repository"

### 2. 关联远程仓库

```bash
# 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/english-learning-miniapp.git

# 或使用 SSH（如果已配置 SSH 密钥）
# git remote add origin git@github.com:YOUR_USERNAME/english-learning-miniapp.git

# 验证远程仓库
git remote -v
```

### 3. 推送代码到 GitHub

```bash
# 首次推送（设置上游分支）
git push -u origin main

# 后续推送
git push
```

### 4. 完整流程（从零开始）

```bash
# 1. 初始化 Git 仓库（如果还没有）
# git init

# 2. 添加所有文件
git add .

# 3. 查看状态
git status

# 4. 提交更改
git commit -m "feat: 初始化小学英语学习小程序项目

- 基于 Taro 4.x + React 18 + TypeScript
- 包含单词学习、听力练习、口语练习功能
- 使用 NestJS + Supabase 作为后端
- 支持 H5 和微信小程序双端"

# 5. 添加远程仓库
git remote add origin https://github.com/YOUR_USERNAME/english-learning-miniapp.git

# 6. 推送到 GitHub
git push -u origin main
```

## 🔒 安全注意事项

### 已被忽略的敏感文件

以下文件已被添加到 `.gitignore`，不会被提交：

```gitignore
.env                    # 开发环境变量
.env.local              # 本地环境变量
.env.development.local  # 开发本地环境变量
.env.test.local         # 测试环境变量
.env.production.local   # 生产本地环境变量
.env.production         # 生产环境变量（刚刚添加）
node_modules/           # 依赖包
dist/                   # 构建产物
```

### ⚠️ 重要提醒

1. **永远不要提交 .env.production**
   - 它包含 AppID、密钥等敏感信息
   - 已经从 git 跟踪中移除
   - 使用 `.env.production.example` 作为模板

2. **检查是否还有其他敏感信息**
   ```bash
   # 搜索可能的密钥
   grep -r "secret\|password\|token\|apikey" . --exclude-dir=node_modules --exclude-dir=.git
   ```

3. **使用 GitHub Secrets（如果使用 GitHub Actions）**
   - 在 GitHub 仓库设置中
   - Settings > Secrets and variables > Actions
   - 添加敏感信息作为 secrets

## 📝 常用 Git 命令

### 基本操作

```bash
# 查看状态
git status

# 查看提交历史
git log --oneline

# 查看文件变更
git diff

# 撤销未暂存的更改
git checkout -- filename

# 撤销已暂存的更改
git reset HEAD filename
```

### 分支操作

```bash
# 创建新分支
git checkout -b feature/new-feature

# 切换分支
git checkout main

# 合并分支
git merge feature/new-feature

# 删除分支
git branch -d feature/new-feature
```

### 远程操作

```bash
# 查看远程仓库
git remote -v

# 拉取最新代码
git pull origin main

# 推送到远程
git push origin main

# 推送所有分支
git push --all origin
```

## 🔄 使用 GitHub Actions 自动化部署

如果你想实现自动化部署，可以创建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'pnpm'

    - name: Install pnpm
      run: npm install -g pnpm

    - name: Install dependencies
      run: pnpm install

    - name: Build
      run: pnpm build:weapp
      env:
        WEAPP_APPID: ${{ secrets.WEAPP_APPID }}
        PROJECT_DOMAIN: ${{ secrets.PROJECT_DOMAIN }}
        COZE_SUPABASE_URL: ${{ secrets.COZE_SUPABASE_URL }}
        COZE_SUPABASE_ANON_KEY: ${{ secrets.COZE_SUPABASE_ANON_KEY }}

    - name: Upload to WeChat
      run: |
        npm install -g miniprogram-ci
        node scripts/upload-weapp.js
```

## 📋 推送前检查清单

- [ ] 已在 GitHub 创建仓库
- [ ] `.gitignore` 已正确配置
- [ ] 敏感文件（.env.production）已从 git 中移除
- [ ] 代码已提交到本地仓库
- [ ] 远程仓库已关联
- [ ] 分支名称正确（main 或 master）

## 🐛 常见问题

### Q1: 推送时提示 "fatal: remote origin already exists"

**解决：**
```bash
# 删除旧的远程仓库
git remote remove origin

# 重新添加
git remote add origin https://github.com/YOUR_USERNAME/REPO.git
```

### Q2: 推送时提示 "error: failed to push some refs"

**解决：**
```bash
# 先拉取远程代码
git pull origin main --allow-unrelated-histories

# 再推送
git push origin main
```

### Q3: 提示 "Updates were rejected because the tip of your current branch is behind"

**解决：**
```bash
# 方式 1: 强制推送（慎用！会覆盖远程代码）
git push -f origin main

# 方式 2: 拉取并合并（推荐）
git pull origin main
git push origin main
```

### Q4: 想要修改最后一次提交信息

**解决：**
```bash
# 修改最后一次提交
git commit --amend -m "新的提交信息"

# 如果已经推送到远程
git push -f origin main  # 强制推送
```

## 📊 查看 GitHub 仓库

推送成功后，访问你的 GitHub 仓库地址：
```
https://github.com/YOUR_USERNAME/english-learning-miniapp
```

你应该能看到：
- 📁 项目文件
- 📝 README.md
- 📊 提交历史
- 🔢 代码统计

## 🎉 完成！

现在你的代码已经安全地托管在 GitHub 上了！

**下一步建议：**
1. 在 GitHub 上设置 Issues 和 Wiki
2. 邀请协作者（如果有）
3. 设置 GitHub Pages（如果想展示 H5 版本）
4. 配置 GitHub Actions（如果需要自动化部署）
