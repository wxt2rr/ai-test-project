#!/bin/bash

# 设置颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== AI 图像生成器启动脚本 ===${NC}"

# 创建一个临时目录来存储pid
mkdir -p .tmp

# 保存当前目录路径
PROJECT_ROOT=$(pwd)

# 启动后端
echo -e "${GREEN}正在启动后端服务器...${NC}"
cd backend && npm install && npm run dev &
BACKEND_PID=$!
echo $BACKEND_PID > $PROJECT_ROOT/.tmp/backend.pid
echo -e "${GREEN}后端服务器正在运行 (PID: $BACKEND_PID)${NC}"

# 返回到项目根目录
cd $PROJECT_ROOT

# 启动前端
echo -e "${GREEN}正在启动前端服务器...${NC}"
cd frontend && npm install && npm run dev &
FRONTEND_PID=$!
echo $FRONTEND_PID > $PROJECT_ROOT/.tmp/frontend.pid
echo -e "${GREEN}前端服务器正在运行 (PID: $FRONTEND_PID)${NC}"

echo -e "${BLUE}=== 所有服务已启动 ===${NC}"
echo -e "前端地址: ${GREEN}http://localhost:3000${NC}"
echo -e "后端地址: ${GREEN}http://localhost:3001${NC}"
echo -e "按 ${RED}Ctrl+C${NC} 停止所有服务"

# 捕获 SIGINT 信号 (Ctrl+C)
trap "kill $FRONTEND_PID $BACKEND_PID; rm -rf $PROJECT_ROOT/.tmp; echo -e '${RED}已停止所有服务${NC}'; exit" INT

# 保持脚本运行
wait 