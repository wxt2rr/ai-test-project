#!/bin/bash

# 设置颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== 停止 AI 图像生成器服务 ===${NC}"

# 检查临时目录是否存在
if [ ! -d ".tmp" ]; then
  echo -e "${RED}未找到运行中的服务信息${NC}"
  exit 1
fi

# 停止后端
if [ -f ".tmp/backend.pid" ]; then
  BACKEND_PID=$(cat .tmp/backend.pid)
  if ps -p $BACKEND_PID > /dev/null; then
    echo -e "${GREEN}正在停止后端服务器 (PID: $BACKEND_PID)...${NC}"
    kill $BACKEND_PID
    echo -e "${GREEN}后端服务器已停止${NC}"
  else
    echo -e "${RED}后端服务器似乎已经停止${NC}"
  fi
else
  echo -e "${RED}未找到后端服务PID${NC}"
fi

# 停止前端
if [ -f ".tmp/frontend.pid" ]; then
  FRONTEND_PID=$(cat .tmp/frontend.pid)
  if ps -p $FRONTEND_PID > /dev/null; then
    echo -e "${GREEN}正在停止前端服务器 (PID: $FRONTEND_PID)...${NC}"
    kill $FRONTEND_PID
    echo -e "${GREEN}前端服务器已停止${NC}"
  else
    echo -e "${RED}前端服务器似乎已经停止${NC}"
  fi
else
  echo -e "${RED}未找到前端服务PID${NC}"
fi

# 清理临时目录
rm -rf .tmp
echo -e "${BLUE}=== 所有服务已停止 ===${NC}" 