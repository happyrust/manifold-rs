# Manifold-RS WebAssembly 演示

这是一个将 Rust 版本的 Manifold 几何库编译为 WebAssembly 的演示应用，展示了在浏览器中进行实时 3D 几何操作的能力。

## 🚀 快速开始

### 1. 构建 WebAssembly 模块

```bash
# 在项目根目录运行
./build-wasm.sh --release --serve
```

这将：
- 编译 Rust 代码为 WebAssembly
- 复制必要文件到 web 目录
- 启动开发服务器

### 2. 手动启动服务器

如果只想启动服务器：

```bash
cd web
python3 serve.py
# 或者
python3 -m http.server 8000
```

然后在浏览器中访问 `http://localhost:8000`

## 🎯 功能特性

### 基本几何体创建
- **球体**: 可调节半径和分段数
- **立方体**: 可调节尺寸
- **圆柱体**: 可调节半径和高度

### 布尔运算
- **并集** (Union): 合并两个几何体
- **交集** (Intersection): 获取两个几何体的重叠部分
- **差集** (Difference): 从第一个几何体中减去第二个

### 变换操作
- **平移**: 在 X、Y、Z 轴上移动几何体
- **缩放**: 调整几何体大小
- **旋转**: 绕轴旋转几何体

### 渲染功能
- **实时 3D 渲染**: 使用 Three.js 进行硬件加速渲染
- **交互式相机**: 鼠标控制视角和缩放
- **线框模式**: 切换实体和线框显示
- **光照系统**: 环境光、方向光和点光源

## 🛠️ 技术架构

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Rust Code     │───▶│  WebAssembly     │───▶│  JavaScript     │
│  (manifold-rs)  │    │   (WASM)         │    │   (Three.js)    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
        │                       │                       │
        ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  C++ Manifold   │    │  wasm-bindgen    │    │   Web Browser   │
│    Library      │    │    Bindings      │    │     Render      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### 核心组件

1. **Rust 绑定层** (`src/lib.rs`)
   - 使用 `cxx` 桥接 C++ Manifold 库
   - 使用 `wasm-bindgen` 暴露 API 给 JavaScript

2. **WebAssembly 模块**
   - 编译后的 Rust 代码
   - 包含所有几何操作逻辑

3. **Web 前端** (`web/`)
   - HTML5 用户界面
   - Three.js 3D 渲染引擎
   - 实时交互控制

## 📁 文件结构

```
web/
├── index.html          # 主页面
├── app.js             # 主应用逻辑
├── serve.py           # 开发服务器
├── pkg/               # WASM 构建产物
│   ├── manifold_rs.js
│   └── manifold_rs_bg.wasm
└── README.md          # 本文件
```

## 🔧 开发指南

### 构建选项

```bash
# Debug 构建（更快，但文件更大）
./build-wasm.sh --dev

# Release 构建（优化，文件更小）
./build-wasm.sh --release

# 清理后构建
./build-wasm.sh --clean --release

# 构建并启动服务器
./build-wasm.sh --release --serve
```

### 调试技巧

1. **浏览器开发者工具**
   - 打开 F12 查看控制台输出
   - 网络面板检查 WASM 文件加载

2. **错误处理**
   - 应用包含详细的错误提示
   - 检查浏览器控制台获取详细信息

3. **性能监控**
   - 使用浏览器性能面板分析渲染性能
   - 监控内存使用情况

### 添加新功能

1. **添加新的几何操作**
   ```rust
   // 在 src/lib.rs 的 wasm_bindings 模块中添加
   #[wasm_bindgen]
   impl WasmManifold {
       #[wasm_bindgen]
       pub fn new_operation(&self, param: f64) -> WasmManifold {
           // 实现新操作
       }
   }
   ```

2. **更新 Web 界面**
   ```javascript
   // 在 web/app.js 中添加对应的 JavaScript 函数
   newOperation() {
       const result = this.manifold.new_operation(param);
       this.addManifoldToScene(result, color);
   }
   ```

3. **添加 UI 控件**
   ```html
   <!-- 在 web/index.html 中添加控件 -->
   <button onclick="newOperation()">新操作</button>
   ```

## 🐛 常见问题

### WASM 加载失败
- 确保使用 HTTP 服务器而不是直接打开文件
- 检查浏览器是否支持 WebAssembly
- 验证 WASM 文件是否正确生成

### 几何操作失败
- 检查输入参数是否有效
- 确保几何体是有效的流形
- 查看浏览器控制台的错误信息

### 渲染性能问题
- 减少几何体的复杂度（分段数）
- 使用线框模式减少渲染负载
- 检查是否有内存泄漏

## 📚 相关资源

- [Manifold 几何库](https://github.com/elalish/manifold)
- [WebAssembly 官方文档](https://webassembly.org/)
- [wasm-bindgen 指南](https://rustwasm.github.io/wasm-bindgen/)
- [Three.js 文档](https://threejs.org/docs/)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

本项目采用 MIT 或 Apache-2.0 双重许可证。
