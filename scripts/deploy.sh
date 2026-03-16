#!/bin/bash

# 微信小程序快速部署脚本

echo "=========================================="
echo "微信小程序快速部署脚本"
echo "=========================================="
echo ""

# 检查是否提供了 AppID
if [ -z "$1" ]; then
    echo "错误：请提供微信小程序 AppID"
    echo "用法: ./scripts/deploy.sh <your-appid>"
    echo "示例: ./scripts/deploy.sh wx1234567890abcdef"
    exit 1
fi

APPID=$1
CONFIG_FILE="project.config.json"

# 检查配置文件是否存在
if [ ! -f "$CONFIG_FILE" ]; then
    echo "错误：找不到 $CONFIG_FILE 文件"
    exit 1
fi

# 备份原配置文件
echo "1. 备份原配置文件..."
cp "$CONFIG_FILE" "$CONFIG_FILE.backup"

# 修改 AppID
echo "2. 修改 AppID 为: $APPID"
# 使用 sed 替换 appid（兼容 macOS 和 Linux）
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s/\"appid\": \"[^\"]*\"/\"appid\": \"$APPID\"/" "$CONFIG_FILE"
else
    # Linux
    sed -i "s/\"appid\": \"[^\"]*\"/\"appid\": \"$APPID\"/" "$CONFIG_FILE"
fi

echo "3. 构建小程序代码..."
pnpm build:weapp

if [ $? -eq 0 ]; then
    echo ""
    echo "=========================================="
    echo "构建成功！"
    echo "=========================================="
    echo ""
    echo "接下来的步骤："
    echo "1. 打开微信开发者工具"
    echo "2. 导入项目（选择当前目录）"
    echo "3. 点击工具栏的'上传'按钮"
    echo "4. 填写版本号和项目备注"
    echo "5. 登录微信小程序后台提交审核"
    echo ""
    echo "配置文件已备份为: $CONFIG_FILE.backup"
    echo "如需恢复，执行: mv $CONFIG_FILE.backup $CONFIG_FILE"
    echo ""
    echo "详细部署指南请查看: docs/WECHAT_DEPLOYMENT_GUIDE.md"
else
    echo "错误：构建失败！"
    echo "恢复配置文件..."
    mv "$CONFIG_FILE.backup" "$CONFIG_FILE"
    exit 1
fi
