// WASM 专用构建脚本
// 这个构建脚本不包含 C++ 编译，只用于 WASM 演示

fn main() {
    // 对于 WASM 构建，我们不需要编译 C++ 代码
    // 只需要设置一些基本的构建配置
    
    println!("cargo:rerun-if-changed=src/lib.rs");
    println!("cargo:rerun-if-changed=src/wasm_demo.rs");
    
    // 如果是文档构建，直接返回
    if std::env::var("DOCS_RS").is_ok() {
        return;
    }
    
    // 对于 WASM 目标，我们使用纯 Rust 实现
    if std::env::var("TARGET").unwrap_or_default().contains("wasm32") {
        println!("cargo:rustc-cfg=wasm_target");
        return;
    }
    
    // 非 WASM 目标的警告
    println!("cargo:warning=This build script is designed for WASM targets only");
}
