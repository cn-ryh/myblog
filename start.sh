#!/usr/bin/env bash
#
# start.sh — 博客平台一键启动脚本
# 用法: ./start.sh [选项]
#
# 选项:
#   --backend-only    仅启动后端
#   --frontend-only   仅启动前端
#   --build           启动前重新构建
#   --help            显示帮助
#

set -e

# ============================================================
# 配置
# ============================================================
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

BACKEND_PORT="${BLOG_SERVER_PORT:-8080}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"
API_BASE_URL="${NEXT_PUBLIC_API_BASE_URL:-http://localhost:${BACKEND_PORT}/api}"

BACKEND_PID=""
FRONTEND_PID=""

# 颜色
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# ============================================================
# 工具函数
# ============================================================
log_info()  { echo -e "${BLUE}[INFO]${NC}  $1"; }
log_ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }
log_step()  { echo -e "\n${CYAN}━━━ $1 ━━━${NC}"; }

# 清理：确保子进程被终止
cleanup() {
    echo ""
    log_info "正在关闭服务..."

    if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
        kill "$BACKEND_PID" 2>/dev/null
        wait "$BACKEND_PID" 2>/dev/null || true
        log_ok "后端已关闭 (PID: $BACKEND_PID)"
    fi

    if [ -n "$FRONTEND_PID" ] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
        kill "$FRONTEND_PID" 2>/dev/null
        wait "$FRONTEND_PID" 2>/dev/null || true
        log_ok "前端已关闭 (PID: $FRONTEND_PID)"
    fi

    log_info "所有服务已停止。再见！"
    exit 0
}

trap cleanup SIGINT SIGTERM

# 等待服务就绪
wait_for_port() {
    local host="$1"
    local port="$2"
    local name="$3"
    local timeout="${4:-60}"

    log_info "等待 $name 启动 (端口 $port)..."

    local elapsed=0
    while [ $elapsed -lt $timeout ]; do
        if curl -s -o /dev/null "http://${host}:${port}" 2>/dev/null; then
            log_ok "$name 已就绪 (${elapsed}s)"
            return 0
        fi
        sleep 1
        elapsed=$((elapsed + 1))
    done

    log_error "$name 启动超时 (${timeout}s)"
    return 1
}

# ============================================================
# 环境检查
# ============================================================
check_prerequisites() {
    log_step "环境检查"

    # Java
    if command -v java &>/dev/null; then
        local java_ver
        java_ver=$(java -version 2>&1 | head -1 | grep -oP '\d+\.\d+\.\d+' | cut -d. -f1)
        if [ "$java_ver" -ge 21 ] 2>/dev/null; then
            log_ok "Java $(java -version 2>&1 | head -1 | grep -oP '"[^"]+"' | tr -d '"')"
        else
            log_warn "Java 版本过低，建议 Java 21+ (当前: $java_ver)"
        fi
    else
        log_error "未找到 Java，请安装 JDK 21+"
        exit 1
    fi

    # Maven
    if command -v mvn &>/dev/null; then
        log_ok "Maven $(mvn -v 2>/dev/null | head -1 | awk '{print $3}')"
    else
        log_error "未找到 Maven"
        exit 1
    fi

    # Node.js
    if command -v node &>/dev/null; then
        log_ok "Node.js $(node -v)"
    else
        log_error "未找到 Node.js"
        exit 1
    fi

    # npm
    if command -v npm &>/dev/null; then
        log_ok "npm $(npm -v)"
    else
        log_error "未找到 npm"
        exit 1
    fi
}

# ============================================================
# 构建
# ============================================================
build_backend() {
    log_step "构建后端"
    cd "$BACKEND_DIR"
    mvn compile -q
    log_ok "后端编译完成"
}

build_frontend() {
    log_step "构建前端"
    cd "$FRONTEND_DIR"
    if [ ! -d "node_modules" ]; then
        log_info "安装前端依赖..."
        npm install --silent
        log_ok "依赖安装完成"
    fi
    log_ok "前端就绪"
}

# ============================================================
# 端口冲突检测
# ============================================================
check_port() {
    local port="$1"
    local name="$2"
    if ss -tlnp | grep -q ":${port} "; then
        local pid
        pid=$(ss -tlnp | grep ":${port} " | grep -oP 'pid=\K\d+' | head -1 || true)
        log_warn "端口 $port ($name) 已被占用 (PID: ${pid:-unknown})"
        return 1
    fi
    return 0
}

kill_port() {
    local port="$1"
    local pid
    pid=$(ss -tlnp | grep ":${port} " | grep -oP 'pid=\K\d+' | head -1 || true)
    if [ -n "$pid" ]; then
        kill "$pid" 2>/dev/null && log_info "已停止 PID $pid (端口 $port)" || true
        sleep 1
    fi
}

# ============================================================
# 启动
# ============================================================
start_backend() {
    log_step "启动后端 (Spring Boot)"

    if ! check_port "$BACKEND_PORT" "后端"; then
        log_warn "尝试停止旧的后端进程..."
        kill_port "$BACKEND_PORT"
        sleep 2
        if ! check_port "$BACKEND_PORT" "后端"; then
            log_error "无法释放端口 $BACKEND_PORT，请手动处理"
            return 1
        fi
    fi

    cd "$BACKEND_DIR"

    # 确保插件目录存在
    mkdir -p data/plugins

    mvn -pl blog-server spring-boot:run \
        -Dspring-boot.run.profiles=dev \
        -Dserver.port="$BACKEND_PORT" \
        > /tmp/blog-backend.log 2>&1 &
    BACKEND_PID=$!

    log_info "后端 PID: $BACKEND_PID"
    log_info "后端日志: /tmp/blog-backend.log"

    if wait_for_port "localhost" "$BACKEND_PORT" "后端" 90; then
        return 0
    else
        log_error "后端启动失败，查看日志: tail -f /tmp/blog-backend.log"
        return 1
    fi
}

start_frontend() {
    log_step "启动前端 (Next.js)"

    if ! check_port "$FRONTEND_PORT" "前端"; then
        log_warn "尝试停止旧的前端进程..."
        kill_port "$FRONTEND_PORT"
        sleep 2
        if ! check_port "$FRONTEND_PORT" "前端"; then
            log_error "无法释放端口 $FRONTEND_PORT，请手动处理"
            return 1
        fi
    fi

    cd "$FRONTEND_DIR"

    export NEXT_PUBLIC_API_BASE_URL="$API_BASE_URL"

    npm run dev -- -p "$FRONTEND_PORT" > /tmp/blog-frontend.log 2>&1 &
    FRONTEND_PID=$!

    log_info "前端 PID: $FRONTEND_PID"
    log_info "前端日志: /tmp/blog-frontend.log"

    if wait_for_port "localhost" "$FRONTEND_PORT" "前端" 60; then
        return 0
    else
        log_error "前端启动失败，查看日志: tail -f /tmp/blog-frontend.log"
        return 1
    fi
}

# ============================================================
# 主流程
# ============================================================
DO_BACKEND=true
DO_FRONTEND=true
DO_BUILD=false

show_help() {
    echo "用法: ./start.sh [选项]"
    echo ""
    echo "选项:"
    echo "  --backend-only    仅启动后端 (端口 $BACKEND_PORT)"
    echo "  --frontend-only   仅启动前端 (端口 $FRONTEND_PORT)"
    echo "  --build           启动前重新构建"
    echo "  --help            显示此帮助"
    echo ""
    echo "环境变量:"
    echo "  BLOG_SERVER_PORT        后端端口 (默认: 8080)"
    echo "  FRONTEND_PORT           前端端口 (默认: 3000)"
    echo "  NEXT_PUBLIC_API_BASE_URL 后端 API 地址"
    echo ""
    echo "示例:"
    echo "  ./start.sh                          # 启动全部"
    echo "  ./start.sh --build                  # 重新构建后启动"
    echo "  ./start.sh --backend-only           # 仅后端"
    echo "  BLOG_SERVER_PORT=8081 ./start.sh    # 自定义后端端口"
}

# 解析参数
for arg in "$@"; do
    case "$arg" in
        --backend-only)  DO_FRONTEND=false ;;
        --frontend-only) DO_BACKEND=false ;;
        --build)         DO_BUILD=true ;;
        --help)          show_help; exit 0 ;;
        *)               log_error "未知选项: $arg"; show_help; exit 1 ;;
    esac
done

# ----- 启动流程 -----
echo ""
echo -e "${CYAN}╔══════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║       🏠  Blog Platform Launcher         ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════╝${NC}"
echo ""

check_prerequisites

if $DO_BUILD; then
    $DO_BACKEND && build_backend
    $DO_FRONTEND && build_frontend
fi

# 确保前端 node_modules 存在
if $DO_FRONTEND && [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    log_info "首次运行，安装前端依赖..."
    cd "$FRONTEND_DIR" && npm install --silent
    log_ok "依赖安装完成"
fi

# 按顺序启动：先后端，再前端
START_OK=true
if $DO_BACKEND; then
    start_backend || START_OK=false
fi

if $DO_FRONTEND && $START_OK; then
    start_frontend || START_OK=false
fi

if ! $START_OK; then
    cleanup
    exit 1
fi

# ----- 启动成功 -----
echo ""
echo -e "${GREEN}╔══════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║        ✨ 所有服务已成功启动！           ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${CYAN}前端 (博客):${NC}  http://localhost:${FRONTEND_PORT}"
echo -e "  ${CYAN}前端 (管理):${NC}  http://localhost:${FRONTEND_PORT}/admin"
echo -e "  ${CYAN}后端 (API):${NC}   http://localhost:${BACKEND_PORT}/api"
echo -e "  ${CYAN}H2 控制台:${NC}    http://localhost:${BACKEND_PORT}/h2-console"
echo ""
echo -e "  ${YELLOW}按 Ctrl+C 停止所有服务${NC}"
echo ""

# 等待任意子进程退出
wait
