# 发布指南

## 📚 快速开始

### 1. 发布前检查

```bash
# 运行发布前检查脚本
./scripts/pre-publish-check.sh
```

### 2. 配置环境变量

```bash
# 复制环境变量示例文件
cp .env.production.example .env.production

# 编辑配置文件，填入实际值
nano .env.production
```

### 3. 执行发布

```bash
# 发布微信小程序
./scripts/publish.sh weapp

# 发布 H5
./scripts/publish.sh web

# 发布抖音小程序
./scripts/publish.sh tt

# 发布所有平台
./scripts/publish.sh all
```

## 📖 详细文档

请查看 [PUBLISH_GUIDE.md](./PUBLISH_GUIDE.md) 获取详细的发布指南，包括：

- 环境配置
- 微信小程序发布流程
- H5 部署流程
- 其他平台发布流程
- 安全检查
- 常见问题

## 🔧 手动发布

如果自动脚本无法使用，可以手动执行以下命令：

### 微信小程序

```bash
# 1. 清理缓存
rm -rf node_modules dist* package-lock.json

# 2. 安装依赖
pnpm install

# 3. 代码检查
pnpm lint:build && pnpm tsc

# 4. 构建
pnpm build:weapp

# 5. 使用微信开发者工具上传
# 打开微信开发者工具 -> 导入 dist 目录 -> 点击上传
```

### H5

```bash
# 1-4 步同上
pnpm install
pnpm lint:build && pnpm tsc
pnpm build:web

# 5. 部署到服务器
scp -r dist-web/* user@your-server:/var/www/html/
```

## 📋 检查清单

发布前请确认：

- [ ] 已运行 `./scripts/pre-publish-check.sh` 并通过
- [ ] 已配置 `.env.production` 环境变量
- [ ] 已在微信公众平台配置服务器域名
- [ ] 已获取正确的 AppID
- [ ] 所有功能已测试验证
- [ ] 代码已提交到版本控制

## 🚀 常见问题

### 构建失败

```bash
# 清理缓存并重新安装
rm -rf node_modules dist* package-lock.json
pnpm install

# 检查代码
pnpm lint:build && pnpm tsc

# 重新构建
pnpm build:weapp
```

### 环境变量问题

确保 `.env.production` 文件包含以下必需配置：

```env
WEAPP_APPID=your_appid
PROJECT_DOMAIN=https://your-domain.com
COZE_SUPABASE_URL=your_supabase_url
COZE_SUPABASE_ANON_KEY=your_supabase_key
```

### 域名配置

在微信公众平台配置以下域名：

- `request` 合法域名：你的 API 域名
- `uploadFile` 合法域名：你的文件上传域名
- `downloadFile` 合法域名：你的文件下载域名
- `audio` 合法域名：你的音频资源域名

## 📞 获取帮助

- 查看详细指南: [PUBLISH_GUIDE.md](./PUBLISH_GUIDE.md)
- 微信官方文档: https://developers.weixin.qq.com/miniprogram/dev/framework/
- Taro 官方文档: https://taro-docs.jd.com/

---

**祝你发布顺利！** 🎉
