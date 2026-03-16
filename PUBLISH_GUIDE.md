# 小程序正式发布指南

## 📋 发布前检查清单

- [ ] 代码已经完成开发和测试
- [ ] 所有功能已验证正常
- [ ] ESLint 和 TypeScript 检查通过
- [ ] 已执行 `pnpm build` 确保编译成功
- [ ] 已配置生产环境的环境变量
- [ ] 已准备好微信小程序的 AppID

## 🔧 环境配置

### 1. 配置生产环境变量

在项目根目录创建 `.env.production` 文件：

```bash
# 项目配置
NODE_ENV=production

# 微信小程序 AppID（从微信公众平台获取）
WEAPP_APPID=your_weapp_appid_here

# 支付宝小程序 AppID（如果需要）
TT_APPID=your_tt_appid_here

# 后端 API 域名（生产环境）
PROJECT_DOMAIN=https://your-production-domain.com

# 数据库配置（如果需要）
COZE_SUPABASE_URL=your_supabase_url
COZE_SUPABASE_ANON_KEY=your_supabase_anon_key

# 其他配置
ENABLE_SOURCEMAP=false
```

### 2. 修改 `project.config.json`

检查 `project.config.json` 文件，确保 AppID 配置正确：

```json
{
  "miniprogramRoot": "dist/",
  "cloudfunctionRoot": "cloudfunctions/",
  "setting": {
    "urlCheck": true,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "preloadBackgroundData": false,
    "minified": true,
    "newFeature": false,
    "coverView": true,
    "nodeModules": false,
    "autoAudits": false,
    "showShadowRootInWxmlPanel": true,
    "scopeDataCheck": false,
    "uglifyFileName": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": false,
    "lazyloadPlaceholderEnable": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "useIsolateContext": true,
    "userConfirmedBundleSwitch": false,
    "packNpmManually": false,
    "packNpmRelationList": [],
    "minifyWXSS": true,
    "disableUseStrict": false,
    "minifyWXML": true,
    "showES6CompileOption": false,
    "useCompilerPlugins": false
  },
  "compileType": "miniprogram",
  "libVersion": "3.0.0",
  "appid": "your_weapp_appid_here",
  "projectname": "english-learning-miniapp",
  "debugOptions": {
    "hidedInDevtools": []
  },
  "scripts": {},
  "staticServerOptions": {
    "baseURL": "",
    "servePath": ""
  }
}
```

## 🚀 微信小程序发布流程

### 步骤 1: 注册微信小程序

1. 访问 [微信公众平台](https://mp.weixin.qq.com/)
2. 点击"立即注册"
3. 选择"小程序"类型
4. 填写账号信息、邮箱、密码等
5. 登录邮箱验证
6. 登录小程序管理后台

### 步骤 2: 完善小程序信息

在小程序管理后台：

1. **设置基本信息**
   - 小程序名称：例如"小学英语学习助手"
   - 小程序头像：上传 144×144 像素的图标
   - 小程序简介：描述小程序的功能
   - 服务类目：选择"教育 > 在线教育"

2. **配置服务器域名**
   - 进入"开发 > 开发管理 > 开发设置"
   - 在"服务器域名"中配置：
     - `request` 合法域名：你的后端 API 域名
     - `uploadFile` 合法域名：你的文件上传域名
     - `downloadFile` 合法域名：你的文件下载域名
     - `audio` 合法域名：你的音频资源域名

3. **获取 AppID**
   - AppID 显示在"开发 > 开发管理 > 开发设置"中
   - 将 AppID 复制到 `.env.production` 和 `project.config.json`

### 步骤 3: 构建生产版本

```bash
# 1. 安装依赖
pnpm install

# 2. 构建微信小程序版本
pnpm build:weapp
```

构建完成后，生成的代码在 `dist/` 目录中。

### 步骤 4: 上传代码

**方法 1: 使用微信开发者工具（推荐）**

1. 打开 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入项目：
   - 点击"+"号
   - 选择 `dist` 目录
   - 填写 AppID
   - 点击"导入"
3. 点击工具栏的"上传"按钮
4. 填写版本号和项目备注
5. 点击"上传"

**方法 2: 使用 CI/CD 自动上传**

如果需要自动化部署，可以使用 `@tarojs/plugin-mini-ci` 插件：

```bash
# 安装 CLI 工具
npm install -g miniprogram-ci

# 配置 CI 密钥（在微信公众平台 > 开发 > 开发设置 > 小程序代码上传）
```

### 步骤 5: 提交审核

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入"管理 > 版本管理"
3. 点击"提交审核"
4. 填写审核信息：
   - 测试账号（如果有）
   - 功能描述
   - 补充说明
5. 上传测试截图（如有需要）
6. 提交审核

审核通常需要 1-7 个工作日。

### 步骤 6: 发布上线

审核通过后：

1. 在"管理 > 版本管理"中点击"发布"
2. 确认发布信息
3. 点击"确定"

发布后，用户就可以在微信中搜索并使用你的小程序了。

## 🌐 H5 发布流程

### 步骤 1: 构建 H5 版本

```bash
# 构建 H5 版本
pnpm build:web
```

构建完成后，生成的代码在 `dist-web/` 目录中。

### 步骤 2: 部署到服务器

**方法 1: 手动部署**

```bash
# 使用 scp 上传到服务器
scp -r dist-web/* user@your-server:/var/www/html/

# 或使用 rsync
rsync -avz dist-web/ user@your-server:/var/www/html/
```

**方法 2: 使用 Nginx 配置**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

### 步骤 3: 配置 HTTPS（推荐）

```bash
# 使用 Let's Encrypt 免费证书
sudo apt-get install certbot python3-certbot-nginx

# 自动配置 HTTPS
sudo certbot --nginx -d your-domain.com
```

## 📱 支付宝/抖音小程序发布

### 支付宝小程序

1. 注册支付宝小程序：https://open.alipay.com/
2. 获取 AppID
3. 配置 `.env.production`：
   ```bash
   ALIPAY_APPID=your_alipay_appid
   ```
4. 构建版本：
   ```bash
   pnpm build:alipay
   ```
5. 使用支付宝开发者工具上传

### 抖音小程序

1. 注册抖音小程序：https://developer.open-douyin.com/
2. 获取 AppID
3. 构建版本：
   ```bash
   pnpm build:tt
   ```
4. 使用抖音开发者工具上传

## 🔒 安全检查

### 发布前必做

1. **移除调试代码**
   - 删除所有 `console.log`
   - 确保没有测试数据

2. **环境变量检查**
   - 确保生产环境变量配置正确
   - 不要泄露敏感信息（密钥、密码等）

3. **API 安全**
   - 后端 API 已配置 CORS
   - 已配置 HTTPS
   - 已配置 rate limiting

4. **隐私合规**
   - 用户协议和服务条款
   - 隐私政策
   - 数据收集说明

## 📊 版本管理

### 版本号规范

使用语义化版本号（Semantic Versioning）：

- `MAJOR.MINOR.PATCH`（主版本.次版本.修订号）
- 例如：`1.0.0` → `1.0.1` → `1.1.0` → `2.0.0`

### 更新日志

维护 `CHANGELOG.md` 记录版本更新：

```markdown
# 更新日志

## [1.0.0] - 2024-03-16

### 新增
- 单词学习功能
- 听力练习功能
- 口语练习功能
- 学习进度跟踪
- 单元分类练习
- 例句播放功能

### 优化
- 界面优化
- 性能优化

### 修复
- 修复音标显示问题
```

## 🚨 常见问题

### Q1: 上传后提示"网络请求失败"

**原因：** 服务器域名未在小程序后台配置

**解决：**
1. 登录微信公众平台
2. 进入"开发 > 开发管理 > 开发设置"
3. 在"服务器域名"中添加你的 API 域名

### Q2: 音频无法播放

**原因：** 音频域名未配置或 HTTPS 证书问题

**解决：**
1. 确保音频域名已配置
2. 确保使用 HTTPS
3. 检查 SSL 证书是否有效

### Q3: 提交审核被拒

**常见原因：**
- 功能描述不清晰
- 缺少必要的服务资质
- 存在诱导分享
- 存在违规内容

**解决：**
- 完善功能描述
- 补充相关资质
- 移除诱导分享代码
- 确保内容合规

### Q4: 构建失败

**常见原因：**
- 依赖未安装
- 环境变量未配置
- TypeScript 类型错误

**解决：**
```bash
# 1. 清理缓存
rm -rf node_modules dist* package-lock.json

# 2. 重新安装依赖
pnpm install

# 3. 检查代码
pnpm lint:build && pnpm tsc

# 4. 重新构建
pnpm build:weapp
```

## 📞 技术支持

- 微信官方文档：https://developers.weixin.qq.com/miniprogram/dev/framework/
- Taro 官方文档：https://taro-docs.jd.com/
- 问题反馈：在项目 GitHub Issues 中提交

---

**祝发布顺利！🎉**
