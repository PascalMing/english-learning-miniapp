#!/bin/bash

# 小程序发布脚本
# 使用方法: ./scripts/publish.sh [platform]
# platform: weapp | web | tt | all

set -e

PLATFORM=${1:-all}
ENV=${NODE_ENV:-production}

echo "=========================================="
echo "  小程序发布脚本"
echo "=========================================="
echo "平台: $PLATFORM"
echo "环境: $ENV"
echo "=========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查函数
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}错误: $1 未安装${NC}"
        exit 1
    fi
}

# 检查必要的命令
check_command pnpm
check_command node

# 检查环境变量
if [ ! -f .env.production ]; then
    echo -e "${YELLOW}警告: .env.production 文件不存在${NC}"
    echo "请先配置生产环境变量"
    exit 1
fi

# 清理旧的构建文件
echo -e "\n${GREEN}[1/5] 清理旧的构建文件...${NC}"
rm -rf dist dist-web

# 安装依赖
echo -e "\n${GREEN}[2/5] 安装依赖...${NC}"
pnpm install

# 代码检查
echo -e "\n${GREEN}[3/5] 代码检查...${NC}"
pnpm lint:build
pnpm tsc

# 构建函数
build_platform() {
    local platform=$1
    echo -e "\n${GREEN}构建 $platform 平台...${NC}"

    case $platform in
        weapp)
            pnpm build:weapp
            echo -e "${GREEN}✓ 微信小程序构建完成${NC}"
            echo "  构建产物: dist/"
            ;;
        web)
            pnpm build:web
            echo -e "${GREEN}✓ H5 构建完成${NC}"
            echo "  构建产物: dist-web/"
            ;;
        tt)
            pnpm build:tt
            echo -e "${GREEN}✓ 抖音小程序构建完成${NC}"
            echo "  构建产物: dist-tt/"
            ;;
        *)
            echo -e "${RED}错误: 不支持的平台 $platform${NC}"
            exit 1
            ;;
    esac
}

# 根据平台构建
echo -e "\n${GREEN}[4/5] 构建应用...${NC}"
if [ "$PLATFORM" = "all" ]; then
    build_platform weapp
    build_platform web
    build_platform tt
else
    build_platform $PLATFORM
fi

# 生成构建报告
echo -e "\n${GREEN}[5/5] 生成构建报告...${NC}"
BUILD_TIME=$(date '+%Y-%m-%d %H:%M:%S')
BUILD_SIZE=$(du -sh dist* 2>/dev/null | awk '{sum+=$1} END {print sum}')

cat > BUILD_REPORT.md << EOF
# 构建报告

- **构建时间**: $BUILD_TIME
- **平台**: $PLATFORM
- **环境**: $ENV
- **总大小**: ${BUILD_SIZE}B

## 构建产物

EOF

if [ "$PLATFORM" = "all" ] || [ "$PLATFORM" = "weapp" ]; then
    echo "- **微信小程序**: dist/ ($(du -sh dist 2>/dev/null | cut -f1))" >> BUILD_REPORT.md
fi

if [ "$PLATFORM" = "all" ] || [ "$PLATFORM" = "web" ]; then
    echo "- **H5**: dist-web/ ($(du -sh dist-web 2>/dev/null | cut -f1))" >> BUILD_REPORT.md
fi

if [ "$PLATFORM" = "all" ] || [ "$PLATFORM" = "tt" ]; then
    echo "- **抖音小程序**: dist-tt/ ($(du -sh dist-tt 2>/dev/null | cut -f1))" >> BUILD_REPORT.md
fi

cat >> BUILD_REPORT.md << EOF

## 下一步

### 微信小程序
1. 打开微信开发者工具
2. 导入 dist/ 目录
3. 点击"上传"按钮
4. 在微信公众平台提交审核

### H5
1. 将 dist-web/ 目录上传到服务器
2. 配置 Nginx 或其他 Web 服务器
3. 配置 HTTPS

### 抖音小程序
1. 打开抖音开发者工具
2. 导入 dist-tt/ 目录
3. 点击"上传"按钮
4. 在抖音开放平台提交审核
EOF

echo -e "${GREEN}✓ 构建报告已生成: BUILD_REPORT.md${NC}"

# 完成
echo -e "\n${GREEN}=========================================="
echo "  构建完成！"
echo "==========================================${NC}"
echo ""
echo -e "${YELLOW}下一步操作：${NC}"
echo "1. 查看 BUILD_REPORT.md 了解详情"
echo "2. 使用相应的开发者工具上传代码"
echo "3. 在对应的平台提交审核"
echo ""
echo -e "${GREEN}祝发布顺利！🎉${NC}"
