// 在 WASM 中使用原生 manifold 库的绑定
// 这个文件将原生的 Manifold 类型包装为 WASM 友好的接口

#[cfg(all(feature = "wasm", not(target_arch = "wasm32")))]
use wasm_bindgen::prelude::*;

#[cfg(all(feature = "wasm", not(target_arch = "wasm32")))]
use serde::{Deserialize, Serialize};

#[cfg(all(feature = "wasm", not(target_arch = "wasm32")))]
use crate::{Manifold, Mesh};

/// 原生 Manifold 的 WASM 包装器
#[cfg(all(feature = "wasm", not(target_arch = "wasm32")))]
#[wasm_bindgen]
pub struct WasmManifold {
    inner: Manifold,
}

#[cfg(all(feature = "wasm", not(target_arch = "wasm32")))]
#[wasm_bindgen]
impl WasmManifold {
    /// 创建球体
    #[wasm_bindgen]
    pub fn sphere(radius: f64, segments: u32) -> WasmManifold {
        WasmManifold {
            inner: Manifold::sphere(radius, segments),
        }
    }

    /// 创建立方体
    #[wasm_bindgen]
    pub fn cube(x_size: f64, y_size: f64, z_size: f64) -> WasmManifold {
        WasmManifold {
            inner: Manifold::cube(x_size, y_size, z_size),
        }
    }

    /// 创建圆柱体
    #[wasm_bindgen]
    pub fn cylinder(radius_low: f64, radius_high: f64, height: f64, segments: u32) -> WasmManifold {
        WasmManifold {
            inner: Manifold::cylinder(radius_low, radius_high, height, segments),
        }
    }

    /// 并集运算
    #[wasm_bindgen]
    pub fn union(&self, other: &WasmManifold) -> WasmManifold {
        WasmManifold {
            inner: self.inner.union(&other.inner),
        }
    }

    /// 交集运算
    #[wasm_bindgen]
    pub fn intersection(&self, other: &WasmManifold) -> WasmManifold {
        WasmManifold {
            inner: self.inner.intersection(&other.inner),
        }
    }

    /// 差集运算
    #[wasm_bindgen]
    pub fn difference(&self, other: &WasmManifold) -> WasmManifold {
        WasmManifold {
            inner: self.inner.difference(&other.inner),
        }
    }

    /// 平移
    #[wasm_bindgen]
    pub fn translate(&self, x: f64, y: f64, z: f64) -> WasmManifold {
        WasmManifold {
            inner: self.inner.translate(x, y, z),
        }
    }

    /// 缩放
    #[wasm_bindgen]
    pub fn scale(&self, x: f64, y: f64, z: f64) -> WasmManifold {
        WasmManifold {
            inner: self.inner.scale(x, y, z),
        }
    }

    /// 旋转
    #[wasm_bindgen]
    pub fn rotate(&self, x: f64, y: f64, z: f64) -> WasmManifold {
        WasmManifold {
            inner: self.inner.rotate(x, y, z),
        }
    }

    /// 获取网格数据
    #[wasm_bindgen]
    pub fn to_mesh(&self) -> WasmMeshData {
        let mesh = self.inner.to_mesh();
        WasmMeshData {
            vertices: mesh.vertices(),
            indices: mesh.indices(),
            num_props: mesh.num_props(),
        }
    }
}

/// 原生网格数据的 WASM 包装器
#[cfg(all(feature = "wasm", not(target_arch = "wasm32")))]
#[wasm_bindgen]
#[derive(Serialize, Deserialize, Clone)]
pub struct WasmMeshData {
    vertices: Vec<f32>,
    indices: Vec<u32>,
    num_props: u32,
}

#[cfg(all(feature = "wasm", not(target_arch = "wasm32")))]
#[wasm_bindgen]
impl WasmMeshData {
    #[wasm_bindgen(getter)]
    pub fn vertices(&self) -> Vec<f32> {
        self.vertices.clone()
    }

    #[wasm_bindgen(getter)]
    pub fn indices(&self) -> Vec<u32> {
        self.indices.clone()
    }

    #[wasm_bindgen(getter)]
    pub fn num_props(&self) -> u32 {
        self.num_props
    }

    #[wasm_bindgen(getter)]
    pub fn vertex_count(&self) -> u32 {
        (self.vertices.len() / self.num_props as usize) as u32
    }

    #[wasm_bindgen(getter)]
    pub fn triangle_count(&self) -> u32 {
        (self.indices.len() / 3) as u32
    }
}

/// WASM 模块初始化
#[cfg(all(feature = "wasm", not(target_arch = "wasm32")))]
#[wasm_bindgen(start)]
pub fn wasm_main() {
    #[cfg(feature = "console_error_panic_hook")]
    console_error_panic_hook::set_once();
    
    web_sys::console::log_1(&"Manifold-RS Native WASM 已初始化".into());
}
