#!/bin/bash

# 发布前检查脚本
# 使用方法: ./scripts/pre-publish-check.sh

set -e

echo "=========================================="
echo "  发布前检查"
echo "=========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查计数器
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0

# 检查函数
check() {
    local check_name=$1
    local check_command=$2

    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    echo -n "检查 $check_name... "

    if eval $check_command > /dev/null 2>&1; then
        echo -e "${GREEN}✓ 通过${NC}"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${RED}✗ 失败${NC}"
        FAILED_CHECKS=$((FAILED_CHECKS + 1))
        return 1
    fi
}

# 环境检查
echo -e "\n${YELLOW}[1/4] 环境检查${NC}"

check "Node.js" "which node"
check "pnpm" "which pnpm"
check "npm" "which npm"

# 文件检查
echo -e "\n${YELLOW}[2/4] 文件检查${NC}"

check "项目根目录" "test -d src"
check "package.json" "test -f package.json"
check "tsconfig.json" "test -f tsconfig.json"
check "配置文件" "test -f .env.production"

# 依赖检查
echo -e "\n${YELLOW}[3/4] 依赖检查${NC}"

check "node_modules" "test -d node_modules"
check "Taro 核心" "test -d node_modules/@tarojs"

# 代码质量检查
echo -e "\n${YELLOW}[4/4] 代码质量检查${NC}"

if [ -f ".env.production" ]; then
    echo -n "检查环境变量配置... "
    if grep -q "WEAPP_APPID=" .env.production && \
       grep -q "PROJECT_DOMAIN=" .env.production && \
       grep -q "COZE_SUPABASE_URL=" .env.production; then
        echo -e "${GREEN}✓ 通过${NC}"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    else
        echo -e "${YELLOW}⚠ 警告: 环境变量可能未完全配置${NC}"
        TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    fi
fi

# 总结
echo -e "\n=========================================="
echo "  检查结果"
echo "=========================================="
echo ""
echo "总检查数: $TOTAL_CHECKS"
echo -e "${GREEN}通过: $PASSED_CHECKS${NC}"
echo -e "${RED}失败: $FAILED_CHECKS${NC}"
echo ""

if [ $FAILED_CHECKS -eq 0 ]; then
    echo -e "${GREEN}✓ 所有检查通过，可以开始发布！${NC}"
    echo ""
    echo "运行以下命令开始发布:"
    echo "  ./scripts/publish.sh weapp   # 发布微信小程序"
    echo "  ./scripts/publish.sh web      # 发布 H5"
    echo "  ./scripts/publish.sh tt       # 发布抖音小程序"
    echo "  ./scripts/publish.sh all      # 发布所有平台"
    exit 0
else
    echo -e "${RED}✗ 检查失败，请修复问题后重试${NC}"
    echo ""
    echo "常见解决方案:"
    echo "1. 运行 'pnpm install' 安装依赖"
    echo "2. 复制 '.env.production.example' 为 '.env.production' 并配置"
    echo "3. 运行 'pnpm lint:build && pnpm tsc' 检查代码"
    exit 1
fi
