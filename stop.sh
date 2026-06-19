#!/usr/bin/env bash
#
# stop.sh — 停止博客平台所有服务
#

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info()  { echo -e "${BLUE}[INFO]${NC}  $1"; }
log_ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }

echo ""
echo -e "${BLUE}╔══════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║        🛑  Stop Blog Platform            ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════╝${NC}"
echo ""

STOPPED=0

# 停止 Next.js 前端 (端口 3000)
FRONTEND_PID=$(ss -tlnp | grep ':3000 ' | grep -oP 'pid=\K\d+' | head -1 || true)
if [ -n "$FRONTEND_PID" ]; then
    kill "$FRONTEND_PID" 2>/dev/null && log_ok "前端已停止 (PID: $FRONTEND_PID)" || log_warn "无法停止前端进程 $FRONTEND_PID"
    STOPPED=$((STOPPED + 1))
else
    log_info "前端未运行"
fi

# 停止 Java 后端 (端口 8080)
BACKEND_PID=$(ss -tlnp | grep ':8080 ' | grep -oP 'pid=\K\d+' | head -1 || true)
if [ -n "$BACKEND_PID" ]; then
    kill "$BACKEND_PID" 2>/dev/null && log_ok "后端已停止 (PID: $BACKEND_PID)" || log_warn "无法停止后端进程 $BACKEND_PID"
    STOPPED=$((STOPPED + 1))
else
    log_info "后端未运行"
fi

# 强制清理可能残留的子进程
pkill -f "next-server" 2>/dev/null || true
pkill -f "spring-boot:run" 2>/dev/null || true
pkill -f "blog-server" 2>/dev/null || true

echo ""
if [ $STOPPED -gt 0 ]; then
    echo -e "  ${GREEN}✅ 已停止 $STOPPED 个服务${NC}"
else
    echo -e "  ${YELLOW}⚠️  没有运行中的服务${NC}"
fi
echo ""
