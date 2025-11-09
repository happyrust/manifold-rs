#!/bin/bash

# Manifold-RS WebAssembly 构建脚本
# 使用方法: ./build-wasm.sh [--dev|--release]

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查依赖
check_dependencies() {
    print_info "检查构建依赖..."
    
    if ! command -v wasm-pack &> /dev/null; then
        print_error "wasm-pack 未安装"
        print_info "请运行: curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh"
        exit 1
    fi
    
    if ! command -v cargo &> /dev/null; then
        print_error "Rust/Cargo 未安装"
        print_info "请访问 https://rustup.rs/ 安装 Rust"
        exit 1
    fi
    
    print_success "所有依赖已安装"
}

# 清理之前的构建
clean_build() {
    print_info "清理之前的构建..."
    
    if [ -d "pkg" ]; then
        rm -rf pkg
        print_info "删除 pkg 目录"
    fi
    
    if [ -d "web/pkg" ]; then
        rm -rf web/pkg
        print_info "删除 web/pkg 目录"
    fi
    
    # 清理 Cargo 构建缓存（可选）
    if [ "$1" = "--clean-all" ]; then
        cargo clean
        print_info "清理 Cargo 构建缓存"
    fi
}

# 构建 WASM 模块
build_wasm() {
    local build_type=${1:-"--dev"}
    
    print_info "开始构建 WebAssembly 模块..."
    print_info "构建类型: $build_type"
    
    # 设置构建参数 - 只包含 WASM 必需的功能，排除默认功能
    local wasm_pack_args="build --target web --features wasm --no-default-features"

    if [ "$build_type" = "--release" ]; then
        wasm_pack_args="$wasm_pack_args --release"
        print_info "使用 Release 模式构建"
    else
        # wasm-pack 的 dev 模式不需要额外参数，默认就是 debug
        print_info "使用 Debug 模式构建"
    fi
    
    # 执行构建
    if wasm-pack $wasm_pack_args; then
        print_success "WebAssembly 模块构建成功"
    else
        print_error "WebAssembly 模块构建失败"
        exit 1
    fi
}

# 复制文件到 web 目录
copy_to_web() {
    print_info "复制构建产物到 web 目录..."
    
    if [ ! -d "pkg" ]; then
        print_error "pkg 目录不存在，构建可能失败"
        exit 1
    fi
    
    # 创建 web/pkg 目录
    mkdir -p web/pkg
    
    # 复制必要文件
    cp pkg/manifold_rs.js web/pkg/
    cp pkg/manifold_rs_bg.wasm web/pkg/
    cp pkg/manifold_rs.d.ts web/pkg/ 2>/dev/null || true
    
    print_success "文件复制完成"
}

# 验证构建结果
verify_build() {
    print_info "验证构建结果..."
    
    local required_files=(
        "web/pkg/manifold_rs.js"
        "web/pkg/manifold_rs_bg.wasm"
        "web/index.html"
        "web/app.js"
    )
    
    local missing_files=()
    
    for file in "${required_files[@]}"; do
        if [ ! -f "$file" ]; then
            missing_files+=("$file")
        fi
    done
    
    if [ ${#missing_files[@]} -eq 0 ]; then
        print_success "所有必需文件都存在"
        
        # 显示文件大小信息
        print_info "构建产物大小:"
        ls -lh web/pkg/manifold_rs_bg.wasm | awk '{print "  WASM: " $5}'
        ls -lh web/pkg/manifold_rs.js | awk '{print "  JS:   " $5}'
        
    else
        print_error "缺少以下文件:"
        for file in "${missing_files[@]}"; do
            echo "  - $file"
        done
        exit 1
    fi
}

# 启动开发服务器
start_dev_server() {
    print_info "启动开发服务器..."
    
    cd web
    
    # 检查是否有 Python
    if command -v python3 &> /dev/null; then
        print_info "使用 Python3 启动服务器 (http://localhost:8000)"
        python3 -m http.server 8000
    elif command -v python &> /dev/null; then
        print_info "使用 Python 启动服务器 (http://localhost:8000)"
        python -m http.server 8000
    elif command -v npx &> /dev/null; then
        print_info "使用 npx serve 启动服务器"
        npx serve -s . -l 8000
    else
        print_warning "未找到合适的 HTTP 服务器"
        print_info "请手动启动 HTTP 服务器，或安装 Python/Node.js"
        print_info "构建完成，文件位于 web/ 目录"
    fi
}

# 显示帮助信息
show_help() {
    echo "Manifold-RS WebAssembly 构建脚本"
    echo ""
    echo "用法:"
    echo "  $0 [选项]"
    echo ""
    echo "选项:"
    echo "  --dev         Debug 模式构建 (默认)"
    echo "  --release     Release 模式构建"
    echo "  --clean       清理之前的构建"
    echo "  --clean-all   清理所有构建缓存"
    echo "  --serve       构建后启动开发服务器"
    echo "  --help        显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 --release --serve    # Release 构建并启动服务器"
    echo "  $0 --clean --dev        # 清理后 Debug 构建"
}

# 主函数
main() {
    local build_type="--dev"
    local should_clean=false
    local should_serve=false
    local clean_all=false
    
    # 解析命令行参数
    while [[ $# -gt 0 ]]; do
        case $1 in
            --dev)
                build_type="--dev"
                shift
                ;;
            --release)
                build_type="--release"
                shift
                ;;
            --clean)
                should_clean=true
                shift
                ;;
            --clean-all)
                should_clean=true
                clean_all=true
                shift
                ;;
            --serve)
                should_serve=true
                shift
                ;;
            --help)
                show_help
                exit 0
                ;;
            *)
                print_error "未知选项: $1"
                show_help
                exit 1
                ;;
        esac
    done
    
    print_info "开始 Manifold-RS WebAssembly 构建流程"
    
    # 执行构建步骤
    check_dependencies
    
    if [ "$should_clean" = true ]; then
        if [ "$clean_all" = true ]; then
            clean_build --clean-all
        else
            clean_build
        fi
    fi
    
    build_wasm "$build_type"
    copy_to_web
    verify_build
    
    print_success "构建完成！"
    print_info "Web 应用文件位于 web/ 目录"
    
    if [ "$should_serve" = true ]; then
        start_dev_server
    else
        print_info "运行 '$0 --serve' 启动开发服务器"
    fi
}

# 运行主函数
main "$@"
