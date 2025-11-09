// Copyright © 2024 The µCAD authors <info@ucad.xyz>
// SPDX-License-Identifier: Apache-2.0

//! 纯 Rust WASM 演示模块
//! 这个模块提供了一个简化的几何操作演示，不依赖 C++ manifold 库

#[cfg(feature = "wasm")]
use wasm_bindgen::prelude::*;

#[cfg(feature = "wasm")]
use serde::{Deserialize, Serialize};

#[cfg(feature = "wasm")]
use std::f32::consts::PI;

/// 3D 向量
#[cfg(feature = "wasm")]
#[derive(Debug, Clone, Copy)]
pub struct Vec3 {
    pub x: f32,
    pub y: f32,
    pub z: f32,
}

#[cfg(feature = "wasm")]
impl Vec3 {
    pub fn new(x: f32, y: f32, z: f32) -> Self {
        Self { x, y, z }
    }

    pub fn length(&self) -> f32 {
        (self.x * self.x + self.y * self.y + self.z * self.z).sqrt()
    }

    pub fn normalize(&self) -> Self {
        let len = self.length();
        if len > 0.0 {
            Self {
                x: self.x / len,
                y: self.y / len,
                z: self.z / len,
            }
        } else {
            *self
        }
    }
}

/// 网格数据结构
#[cfg(feature = "wasm")]
#[wasm_bindgen]
#[derive(Serialize, Deserialize, Clone)]
pub struct DemoMeshData {
    vertices: Vec<f32>,
    indices: Vec<u32>,
    num_props: u32,
}

#[cfg(feature = "wasm")]
#[wasm_bindgen]
impl DemoMeshData {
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

/// WASM 几何体演示类
#[cfg(feature = "wasm")]
#[wasm_bindgen]
pub struct DemoManifold {
    mesh_data: DemoMeshData,
}

#[cfg(feature = "wasm")]
#[wasm_bindgen]
impl DemoManifold {
    /// 创建球体
    #[wasm_bindgen]
    pub fn sphere(radius: f32, segments: u32) -> DemoManifold {
        let mesh_data = generate_sphere(radius, segments);
        DemoManifold { mesh_data }
    }

    /// 创建立方体
    #[wasm_bindgen]
    pub fn cube(size: f32) -> DemoManifold {
        let mesh_data = generate_cube(size);
        DemoManifold { mesh_data }
    }

    /// 创建指定尺寸的立方体
    pub fn cube_with_dimensions(x_size: f32, y_size: f32, z_size: f32) -> DemoManifold {
        let mesh_data = generate_cube_with_dimensions(x_size, y_size, z_size);
        DemoManifold { mesh_data }
    }

    /// 创建圆柱体
    #[wasm_bindgen]
    pub fn cylinder(radius: f32, height: f32, segments: u32) -> DemoManifold {
        let mesh_data = generate_cylinder(radius, height, segments);
        DemoManifold { mesh_data }
    }

    /// 获取网格数据
    #[wasm_bindgen]
    pub fn to_mesh(&self) -> DemoMeshData {
        self.mesh_data.clone()
    }

    /// 平移
    #[wasm_bindgen]
    pub fn translate(&self, x: f32, y: f32, z: f32) -> DemoManifold {
        let mut new_vertices = self.mesh_data.vertices.clone();
        
        // 对每个顶点应用平移
        for i in (0..new_vertices.len()).step_by(3) {
            new_vertices[i] += x;
            new_vertices[i + 1] += y;
            new_vertices[i + 2] += z;
        }

        DemoManifold {
            mesh_data: DemoMeshData {
                vertices: new_vertices,
                indices: self.mesh_data.indices.clone(),
                num_props: self.mesh_data.num_props,
            },
        }
    }

    /// 缩放
    #[wasm_bindgen]
    pub fn scale(&self, x: f32, y: f32, z: f32) -> DemoManifold {
        let mut new_vertices = self.mesh_data.vertices.clone();
        
        // 对每个顶点应用缩放
        for i in (0..new_vertices.len()).step_by(3) {
            new_vertices[i] *= x;
            new_vertices[i + 1] *= y;
            new_vertices[i + 2] *= z;
        }

        DemoManifold {
            mesh_data: DemoMeshData {
                vertices: new_vertices,
                indices: self.mesh_data.indices.clone(),
                num_props: self.mesh_data.num_props,
            },
        }
    }

    /// 改进的并集操作（基于实际几何合并）
    #[wasm_bindgen]
    pub fn union(&self, other: &DemoManifold) -> DemoManifold {
        // 简单但更合理的并集：直接合并两个网格
        // 这样可以保持原始几何体的形状和细节
        let mut combined_vertices = self.mesh_data.vertices.clone();
        let mut combined_indices = self.mesh_data.indices.clone();

        let vertex_offset = (combined_vertices.len() / 3) as u32;

        // 添加第二个网格的顶点和索引
        combined_vertices.extend(&other.mesh_data.vertices);
        for &index in &other.mesh_data.indices {
            combined_indices.push(index + vertex_offset);
        }

        DemoManifold {
            mesh_data: DemoMeshData {
                vertices: combined_vertices,
                indices: combined_indices,
                num_props: self.mesh_data.num_props,
            },
        }
    }

    /// 改进的交集操作（基于重叠区域的实现）
    #[wasm_bindgen]
    pub fn intersection(&self, other: &DemoManifold) -> DemoManifold {
        // 计算两个对象的重叠区域
        let (min1, max1) = self.get_bounding_box();
        let (min2, max2) = other.get_bounding_box();

        let intersect_min = Vec3::new(
            min1.x.max(min2.x),
            min1.y.max(min2.y),
            min1.z.max(min2.z),
        );
        let intersect_max = Vec3::new(
            max1.x.min(max2.x),
            max1.y.min(max2.y),
            max1.z.min(max2.z),
        );

        // 检查是否有有效的交集
        if intersect_min.x >= intersect_max.x ||
           intersect_min.y >= intersect_max.y ||
           intersect_min.z >= intersect_max.z {
            // 没有交集，返回一个很小的立方体
            return DemoManifold::cube(0.01);
        }

        // 计算交集区域的实际尺寸
        let size_x = intersect_max.x - intersect_min.x;
        let size_y = intersect_max.y - intersect_min.y;
        let size_z = intersect_max.z - intersect_min.z;
        let center_x = (intersect_min.x + intersect_max.x) / 2.0;
        let center_y = (intersect_min.y + intersect_max.y) / 2.0;
        let center_z = (intersect_min.z + intersect_max.z) / 2.0;

        // 创建一个表示交集的立方体，使用实际的重叠尺寸
        let intersect_cube = DemoManifold::cube_with_dimensions(size_x, size_y, size_z);
        intersect_cube.translate(center_x, center_y, center_z)
    }

    /// 改进的差集操作（基于位置的简化实现）
    #[wasm_bindgen]
    pub fn difference(&self, other: &DemoManifold) -> DemoManifold {
        // 简化的差集：返回第一个对象的缩小版本，模拟被减去的效果
        let (min1, max1) = self.get_bounding_box();
        let (min2, max2) = other.get_bounding_box();

        // 计算重叠程度 - 修复公式
        let overlap_x = (max1.x.min(max2.x) - min1.x.max(min2.x)).max(0.0);
        let overlap_y = (max1.y.min(max2.y) - min1.y.max(min2.y)).max(0.0);
        let overlap_z = (max1.z.min(max2.z) - min1.z.max(min2.z)).max(0.0);

        let overlap_volume = overlap_x * overlap_y * overlap_z;

        if overlap_volume > 0.0 {
            // 有重叠，缩小第一个对象
            let scale_factor = 0.7; // 模拟被减去的效果
            self.scale(scale_factor, scale_factor, scale_factor)
        } else {
            // 没有重叠，返回原始对象
            self.clone()
        }
    }

    /// 获取包围盒
    fn get_bounding_box(&self) -> (Vec3, Vec3) {
        let vertices = &self.mesh_data.vertices;
        if vertices.is_empty() {
            return (Vec3::new(0.0, 0.0, 0.0), Vec3::new(0.0, 0.0, 0.0));
        }

        let mut min = Vec3::new(vertices[0], vertices[1], vertices[2]);
        let mut max = min;

        for i in (0..vertices.len()).step_by(3) {
            let v = Vec3::new(vertices[i], vertices[i + 1], vertices[i + 2]);
            min.x = min.x.min(v.x);
            min.y = min.y.min(v.y);
            min.z = min.z.min(v.z);
            max.x = max.x.max(v.x);
            max.y = max.y.max(v.y);
            max.z = max.z.max(v.z);
        }

        (min, max)
    }

    /// 克隆对象
    fn clone(&self) -> DemoManifold {
        DemoManifold {
            mesh_data: self.mesh_data.clone(),
        }
    }
}

/// 生成球体网格
#[cfg(feature = "wasm")]
fn generate_sphere(radius: f32, segments: u32) -> DemoMeshData {
    let mut vertices = Vec::new();
    let mut indices = Vec::new();

    let rings = segments;
    let sectors = segments * 2;

    // 生成顶点
    for i in 0..=rings {
        let phi = PI * i as f32 / rings as f32;
        let sin_phi = phi.sin();
        let cos_phi = phi.cos();

        for j in 0..=sectors {
            let theta = 2.0 * PI * j as f32 / sectors as f32;
            let sin_theta = theta.sin();
            let cos_theta = theta.cos();

            let x = radius * sin_phi * cos_theta;
            let y = radius * cos_phi;
            let z = radius * sin_phi * sin_theta;

            vertices.extend_from_slice(&[x, y, z]);
        }
    }

    // 生成索引
    for i in 0..rings {
        for j in 0..sectors {
            let first = i * (sectors + 1) + j;
            let second = first + sectors + 1;

            indices.extend_from_slice(&[first, second, first + 1]);
            indices.extend_from_slice(&[second, second + 1, first + 1]);
        }
    }

    DemoMeshData {
        vertices,
        indices,
        num_props: 3,
    }
}

/// 生成立方体网格
#[cfg(feature = "wasm")]
fn generate_cube(size: f32) -> DemoMeshData {
    generate_cube_with_dimensions(size, size, size)
}

/// 生成指定尺寸的立方体网格
#[cfg(feature = "wasm")]
fn generate_cube_with_dimensions(x_size: f32, y_size: f32, z_size: f32) -> DemoMeshData {
    let half_x = x_size / 2.0;
    let half_y = y_size / 2.0;
    let half_z = z_size / 2.0;
    
    #[rustfmt::skip]
    let vertices = vec![
        // 前面
        -half_x, -half_y,  half_z,
         half_x, -half_y,  half_z,
         half_x,  half_y,  half_z,
        -half_x,  half_y,  half_z,
        // 后面
        -half_x, -half_y, -half_z,
        -half_x,  half_y, -half_z,
         half_x,  half_y, -half_z,
         half_x, -half_y, -half_z,
        // 顶面
        -half_x,  half_y, -half_z,
        -half_x,  half_y,  half_z,
         half_x,  half_y,  half_z,
         half_x,  half_y, -half_z,
        // 底面
        -half_x, -half_y, -half_z,
         half_x, -half_y, -half_z,
         half_x, -half_y,  half_z,
        -half_x, -half_y,  half_z,
        // 右面
         half_x, -half_y, -half_z,
         half_x,  half_y, -half_z,
         half_x,  half_y,  half_z,
         half_x, -half_y,  half_z,
        // 左面
        -half_x, -half_y, -half_z,
        -half_x, -half_y,  half_z,
        -half_x,  half_y,  half_z,
        -half_x,  half_y, -half_z,
    ];

    #[rustfmt::skip]
    let indices = vec![
        0,  1,  2,   0,  2,  3,   // 前面
        4,  5,  6,   4,  6,  7,   // 后面
        8,  9, 10,   8, 10, 11,   // 顶面
        12, 13, 14,  12, 14, 15,  // 底面
        16, 17, 18,  16, 18, 19,  // 右面
        20, 21, 22,  20, 22, 23,  // 左面
    ];

    DemoMeshData {
        vertices,
        indices,
        num_props: 3,
    }
}

/// 生成圆柱体网格
#[cfg(feature = "wasm")]
fn generate_cylinder(radius: f32, height: f32, segments: u32) -> DemoMeshData {
    let mut vertices = Vec::new();
    let mut indices = Vec::new();

    let half_height = height / 2.0;

    // 顶部和底部中心点
    vertices.extend_from_slice(&[0.0, half_height, 0.0]);   // 顶部中心
    vertices.extend_from_slice(&[0.0, -half_height, 0.0]);  // 底部中心

    // 生成圆周顶点
    for i in 0..segments {
        let angle = 2.0 * PI * i as f32 / segments as f32;
        let x = radius * angle.cos();
        let z = radius * angle.sin();

        // 顶部圆周
        vertices.extend_from_slice(&[x, half_height, z]);
        // 底部圆周
        vertices.extend_from_slice(&[x, -half_height, z]);
    }

    // 生成索引
    for i in 0..segments {
        let next = (i + 1) % segments;
        
        let top_current = 2 + i * 2;
        let top_next = 2 + next * 2;
        let bottom_current = 2 + i * 2 + 1;
        let bottom_next = 2 + next * 2 + 1;

        // 顶面三角形
        indices.extend_from_slice(&[0, top_next, top_current]);
        
        // 底面三角形
        indices.extend_from_slice(&[1, bottom_current, bottom_next]);
        
        // 侧面四边形（两个三角形）
        indices.extend_from_slice(&[top_current, bottom_current, top_next]);
        indices.extend_from_slice(&[top_next, bottom_current, bottom_next]);
    }

    DemoMeshData {
        vertices,
        indices,
        num_props: 3,
    }
}

/// WASM 模块初始化
#[cfg(feature = "wasm")]
#[wasm_bindgen(start)]
pub fn wasm_main() {
    #[cfg(feature = "console_error_panic_hook")]
    console_error_panic_hook::set_once();
    
    web_sys::console::log_1(&"Manifold-RS WASM Demo 已初始化".into());
}
