# 微信小程序部署说明

## 快速开始

### 1. 使用部署脚本（推荐）

```bash
# 提供你的微信小程序 AppID
./scripts/deploy.sh wx1234567890abcdef
```

这个脚本会自动：
- 修改 `project.config.json` 中的 AppID
- 构建微信小程序代码
- 生成部署指南

### 2. 手动部署步骤

如果需要手动配置，请按以下步骤操作：

#### Step 1: 修改 AppID

编辑 `project.config.json` 文件：

```json
{
  "appid": "你的真实AppID"
}
```

#### Step 2: 构建小程序

```bash
pnpm build:weapp
```

#### Step 3: 上传代码

1. 打开微信开发者工具
2. 导入项目
3. 点击"上传"按钮
4. 填写版本号和备注
5. 确认上传

#### Step 4: 提交审核

1. 登录微信小程序后台
2. 进入"版本管理"
3. 点击"提交审核"
4. 填写审核信息
5. 等待审核（1-7个工作日）

#### Step 5: 正式发布

审核通过后，在后台点击"全量发布"

## 重要提示

### 前提条件

- [ ] 已注册微信小程序账号
- [ ] 已获取 AppID
- [ ] 后端已部署到生产服务器
- [ ] 后端域名支持 HTTPS
- [ ] 域名已备案（如需）
- [ ] 已在微信小程序后台配置服务器域名

### 常见问题

#### Q: 为什么其他人扫码访问不了？

A: 原因可能有：
1. AppID 为测试账号（touristappid）
2. 小程序未正式发布
3. 域名未配置白名单
4. 后端未部署到生产环境

#### Q: 如何配置服务器域名？

A: 登录微信小程序后台 -> 开发 -> 开发设置 -> 服务器域名，添加你的后端域名。

#### Q: 审核需要多久？

A: 通常 1-7 个工作日，由微信审核团队决定。

## 文档

详细的部署指南请查看：[docs/WECHAT_DEPLOYMENT_GUIDE.md](./WECHAT_DEPLOYMENT_GUIDE.md)

## 开发环境 vs 生产环境

### 开发环境

- AppID: touristappid
- API: http://localhost:3000
- 用于本地开发和调试

### 生产环境

- AppID: 真实 AppID
- API: https://your-domain.com
- 用于正式发布

## 环境配置

### 开发环境

复制 `.env.production.example` 为 `.env.development`，然后修改配置。

### 生产环境

复制 `.env.production.example` 为 `.env.production`，填写生产环境配置。

## 联系支持

如有问题，请查看：
- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- 部署详细指南: `docs/WECHAT_DEPLOYMENT_GUIDE.md`
