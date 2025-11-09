#!/usr/bin/env python3
"""
简单的 HTTP 服务器，支持 WASM 文件的正确 MIME 类型
用于开发 Manifold-RS WebAssembly 应用
"""

import http.server
import socketserver
import mimetypes
import os
import sys
from pathlib import Path

# 添加 WASM MIME 类型
mimetypes.add_type('application/wasm', '.wasm')

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # 添加 CORS 头部，允许跨域请求
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def log_message(self, format, *args):
        # 自定义日志格式
        print(f"[{self.log_date_time_string()}] {format % args}")

def main():
    port = 8000
    
    # 检查命令行参数
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except ValueError:
            print(f"错误: 无效的端口号 '{sys.argv[1]}'")
            sys.exit(1)
    
    # 确保在正确的目录中
    web_dir = Path(__file__).parent
    os.chdir(web_dir)
    
    print(f"Manifold-RS WebAssembly 开发服务器")
    print(f"目录: {web_dir.absolute()}")
    print(f"端口: {port}")
    print(f"URL: http://localhost:{port}")
    print("按 Ctrl+C 停止服务器")
    print("-" * 50)
    
    # 检查必要文件
    required_files = ['index.html', 'app.js']
    missing_files = []
    
    for file in required_files:
        if not Path(file).exists():
            missing_files.append(file)
    
    if missing_files:
        print("警告: 缺少以下文件:")
        for file in missing_files:
            print(f"  - {file}")
        print()
    
    # 检查 WASM 文件
    wasm_files = list(Path('pkg').glob('*.wasm')) if Path('pkg').exists() else []
    if not wasm_files:
        print("警告: 未找到 WASM 文件，请先运行构建脚本")
        print("运行: ../build-wasm.sh --dev")
        print()
    else:
        print(f"找到 WASM 文件: {[f.name for f in wasm_files]}")
        print()
    
    try:
        with socketserver.TCPServer(("", port), CustomHTTPRequestHandler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n服务器已停止")
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"错误: 端口 {port} 已被占用")
            print(f"请尝试其他端口: python3 serve.py {port + 1}")
        else:
            print(f"错误: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
