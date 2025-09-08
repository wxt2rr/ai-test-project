#!/bin/bash

echo "🚀 Starting PosterAgent..."

# 检查Java版本
echo "📋 Checking Java version..."
java -version

# 检查环境变量
echo "🔧 Checking environment variables..."
if [ -z "$OPENAI_API_KEY" ]; then
    echo "⚠️  Warning: OPENAI_API_KEY not set"
    export OPENAI_API_KEY="demo-key"
fi

if [ -z "$JWT_SECRET" ]; then
    echo "⚠️  Warning: JWT_SECRET not set"
    export JWT_SECRET="demo-secret"
fi

# 创建必要的目录
echo "📁 Creating necessary directories..."
mkdir -p logs
mkdir -p storage
mkdir -p exports

# 尝试使用Maven Wrapper或直接使用Java
if command -v mvn &> /dev/null; then
    echo "🔨 Using Maven to build and run..."
    mvn spring-boot:run
elif [ -f "mvnw" ]; then
    echo "🔨 Using Maven Wrapper to build and run..."
    ./mvnw spring-boot:run
else
    echo "❌ Maven not found. Please install Maven or use Maven Wrapper."
    echo "📖 You can install Maven with: brew install maven (macOS) or apt install maven (Ubuntu)"
    exit 1
fi 