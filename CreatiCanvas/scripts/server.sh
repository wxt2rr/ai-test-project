#!/bin/bash

# CreatiCanvas 项目管理脚本
# 用法: ./scripts/server.sh [start|stop|restart|status|logs]

# 项目根目录
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PID_FILE="${PROJECT_DIR}/.next/server.pid"
LOG_FILE="${PROJECT_DIR}/logs/server.log"
PORT=3000

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}[$(date '+%Y-%m-%d %H:%M:%S')] ${message}${NC}"
}

# 检查进程是否运行
is_running() {
    if [ -f "$PID_FILE" ]; then
        local pid=$(cat "$PID_FILE")
        if kill -0 "$pid" 2>/dev/null; then
            return 0
        else
            rm -f "$PID_FILE"
            return 1
        fi
    fi
    return 1
}

# 获取运行中的进程PID
get_pid() {
    if [ -f "$PID_FILE" ]; then
        cat "$PID_FILE"
    else
        # 尝试通过端口查找进程
        lsof -ti:$PORT 2>/dev/null | head -1
    fi
}

# 检查端口是否被占用
check_port() {
    lsof -ti:$PORT >/dev/null 2>&1
}

# 获取占用端口的进程ID
get_port_pid() {
    lsof -ti:$PORT 2>/dev/null | head -1
}

# 获取进程详细信息
get_process_info() {
    local pid=$1
    if [ -n "$pid" ]; then
        ps -p "$pid" -o pid,ppid,comm,args 2>/dev/null
    fi
}

# 清理端口占用
cleanup_port() {
    local port_pid=$(get_port_pid)
    if [ -n "$port_pid" ]; then
        print_message $YELLOW "发现端口 $PORT 被进程 $port_pid 占用"
        
        # 获取进程详细信息
        local process_cmd=$(ps -p "$port_pid" -o args= 2>/dev/null || echo "")
        print_message $BLUE "进程命令: $process_cmd"
        
        # 检查是否是开发服务器相关进程
        if [[ "$process_cmd" == *"next"* ]] || [[ "$process_cmd" == *"npm run dev"* ]] || [[ "$process_cmd" == *"node"* ]]; then
            print_message $BLUE "检测到开发服务器相关进程，正在清理..."
            
            # 优雅终止
            kill "$port_pid" 2>/dev/null
            sleep 2
            
            # 检查是否还在运行
            if kill -0 "$port_pid" 2>/dev/null; then
                print_message $YELLOW "优雅终止失败，强制终止进程"
                kill -9 "$port_pid" 2>/dev/null
                sleep 1
            fi
            
            # 再次检查端口
            if check_port; then
                local new_pid=$(get_port_pid)
                if [ "$new_pid" != "$port_pid" ] && [ -n "$new_pid" ]; then
                    print_message $YELLOW "端口仍被新进程 $new_pid 占用，继续清理..."
                    cleanup_port  # 递归清理
                else
                    print_message $RED "❌ 无法清理端口 $PORT"
                    return 1
                fi
            else
                print_message $GREEN "✅ 端口 $PORT 已清理"
                return 0
            fi
        else
            print_message $YELLOW "⚠️  端口被非开发服务器进程占用，强制清理..."
            kill -9 "$port_pid" 2>/dev/null
            sleep 1
            
            if ! check_port; then
                print_message $GREEN "✅ 端口 $PORT 已清理"
                return 0
            else
                print_message $RED "❌ 无法清理端口 $PORT"
                return 1
            fi
        fi
    fi
    return 0
}

# 智能端口清理（清理所有相关进程）
cleanup_all_related_processes() {
    print_message $BLUE "清理所有相关开发服务器进程..."
    
    # 查找所有相关进程
    local pids=$(ps aux | grep -E "(next.*dev|npm.*run.*dev)" | grep -v grep | awk '{print $2}' || echo "")
    
    if [ -n "$pids" ]; then
        print_message $YELLOW "发现相关进程: $pids"
        for pid in $pids; do
            if kill -0 "$pid" 2>/dev/null; then
                print_message $BLUE "终止进程 $pid"
                kill -9 "$pid" 2>/dev/null
            fi
        done
        sleep 2
    fi
    
    # 最后清理端口
    cleanup_port
}

# 启动服务
start_server() {
    print_message $BLUE "正在启动 CreatiCanvas 服务..."
    
    if is_running; then
        print_message $YELLOW "服务已经在运行中 (PID: $(get_pid))"
        return 1
    fi
    
    # 检查并清理端口占用
    if check_port; then
        print_message $YELLOW "端口 $PORT 已被占用，正在自动清理..."
        if ! cleanup_port; then
            print_message $RED "端口清理失败，尝试清理所有相关进程..."
            cleanup_all_related_processes
            
            # 最终检查
            if check_port; then
                print_message $RED "❌ 无法清理端口 $PORT，启动失败"
                print_message $RED "请手动检查并终止占用端口的进程："
                print_message $RED "   lsof -ti:$PORT | xargs kill -9"
                return 1
            fi
        fi
        print_message $GREEN "端口清理完成，继续启动服务..."
    fi
    
    # 确保目录存在
    mkdir -p "${PROJECT_DIR}/logs"
    mkdir -p "${PROJECT_DIR}/.next"
    
    cd "$PROJECT_DIR"
    
    # 检查依赖
    if [ ! -d "node_modules" ]; then
        print_message $YELLOW "正在安装依赖..."
        npm install
    fi
    
    # 启动服务
    print_message $BLUE "启动开发服务器..."
    nohup npm run dev > "$LOG_FILE" 2>&1 &
    local pid=$!
    echo $pid > "$PID_FILE"
    
    # 等待服务启动
    sleep 3
    
    if is_running; then
        print_message $GREEN "✅ 服务启动成功!"
        print_message $GREEN "   PID: $pid"
        print_message $GREEN "   URL: http://localhost:$PORT"
        print_message $GREEN "   日志: $LOG_FILE"
    else
        print_message $RED "❌ 服务启动失败，请查看日志: $LOG_FILE"
        return 1
    fi
}

# 停止服务
stop_server() {
    print_message $BLUE "正在停止 CreatiCanvas 服务..."
    
    if ! is_running; then
        print_message $YELLOW "服务未在运行"
        return 1
    fi
    
    local pid=$(get_pid)
    
    # 优雅停止
    if kill "$pid" 2>/dev/null; then
        print_message $BLUE "发送停止信号..."
        
        # 等待最多10秒
        local count=0
        while [ $count -lt 10 ] && is_running; do
            sleep 1
            count=$((count + 1))
        done
        
        if is_running; then
            print_message $YELLOW "优雅停止超时，强制终止..."
            kill -9 "$pid" 2>/dev/null
        fi
    fi
    
    # 清理PID文件
    rm -f "$PID_FILE"
    
    # 确保端口释放
    local port_pid=$(lsof -ti:$PORT 2>/dev/null)
    if [ -n "$port_pid" ]; then
        kill -9 "$port_pid" 2>/dev/null
    fi
    
    print_message $GREEN "✅ 服务已停止"
}

# 重启服务
restart_server() {
    print_message $BLUE "正在重启 CreatiCanvas 服务..."
    stop_server
    sleep 2
    start_server
}

# 查看服务状态
show_status() {
    print_message $BLUE "CreatiCanvas 服务状态:"
    
    if is_running; then
        local pid=$(get_pid)
        print_message $GREEN "✅ 服务正在运行"
        print_message $GREEN "   PID: $pid"
        print_message $GREEN "   URL: http://localhost:$PORT"
        print_message $GREEN "   启动时间: $(ps -o lstart= -p "$pid" 2>/dev/null || echo "未知")"
        
        # 显示内存使用
        local memory=$(ps -o rss= -p "$pid" 2>/dev/null | awk '{print int($1/1024)" MB"}')
        if [ -n "$memory" ]; then
            print_message $GREEN "   内存使用: $memory"
        fi
    else
        print_message $RED "❌ 服务未运行"
    fi
    
    # 显示端口状态
    if lsof -ti:$PORT >/dev/null 2>&1; then
        local port_process=$(lsof -ti:$PORT | head -1)
        print_message $BLUE "   端口 $PORT: 被进程 $port_process 占用"
    else
        print_message $BLUE "   端口 $PORT: 可用"
    fi
}

# 查看日志
show_logs() {
    if [ ! -f "$LOG_FILE" ]; then
        print_message $YELLOW "日志文件不存在: $LOG_FILE"
        return 1
    fi
    
    print_message $BLUE "显示最近50行日志 (按 Ctrl+C 退出):"
    echo "----------------------------------------"
    
    if command -v tail >/dev/null 2>&1; then
        tail -f -n 50 "$LOG_FILE"
    else
        cat "$LOG_FILE" | tail -n 50
    fi
}

# 清理日志
clean_logs() {
    print_message $BLUE "正在清理日志..."
    
    if [ -f "$LOG_FILE" ]; then
        > "$LOG_FILE"
        print_message $GREEN "✅ 日志已清理"
    else
        print_message $YELLOW "日志文件不存在"
    fi
}

# 显示帮助信息
show_help() {
    echo -e "${BLUE}CreatiCanvas 项目管理脚本${NC}"
    echo ""
    echo "用法: $0 [命令]"
    echo ""
    echo "可用命令:"
    echo "  start     启动服务 (自动清理端口占用)"
    echo "  stop      停止服务"
    echo "  restart   重启服务"
    echo "  status    查看服务状态"
    echo "  logs      查看实时日志"
    echo "  clean     清理日志文件"
    echo "  cleanup   手动清理端口占用"
    echo "  help      显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 start         # 启动服务"
    echo "  $0 restart       # 重启服务"
    echo "  $0 status        # 查看状态"
    echo "  $0 cleanup       # 清理端口占用"
    echo ""
    echo -e "${YELLOW}注意: 确保在项目根目录执行此脚本${NC}"
}

# 主函数
main() {
    case "${1:-help}" in
        start)
            start_server
            ;;
        stop)
            stop_server
            ;;
        restart)
            restart_server
            ;;
        status)
            show_status
            ;;
        logs)
            show_logs
            ;;
        clean)
            clean_logs
            ;;
        cleanup)
            print_message $BLUE "手动清理端口占用..."
            cleanup_all_related_processes
            if ! check_port; then
                print_message $GREEN "✅ 端口清理完成"
            else
                print_message $RED "❌ 端口清理失败"
                print_message $RED "请手动执行: lsof -ti:$PORT | xargs kill -9"
            fi
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            print_message $RED "未知命令: $1"
            echo ""
            show_help
            exit 1
            ;;
    esac
}

# 检查是否在项目根目录
if [ ! -f "${PROJECT_DIR}/package.json" ]; then
    print_message $RED "错误: 请在项目根目录执行此脚本"
    print_message $RED "当前目录: $(pwd)"
    print_message $RED "期望目录: $PROJECT_DIR"
    exit 1
fi

# 执行主函数
main "$@"