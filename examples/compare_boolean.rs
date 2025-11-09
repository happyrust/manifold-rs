// 对比原生 Rust 和 WASM 版本的布尔运算结果
use manifold_rs::Manifold;

fn print_mesh_info(manifold: &Manifold, name: &str) {
    let mesh = manifold.to_mesh();
    let vertices = mesh.vertices();
    let indices = mesh.indices();
    
    println!("=== {} ===", name);
    println!("顶点数: {}", vertices.len() / mesh.num_props() as usize);
    println!("三角形数: {}", indices.len() / 3);
    
    // 计算包围盒
    if !vertices.is_empty() {
        let mut min_x = vertices[0];
        let mut max_x = vertices[0];
        let mut min_y = vertices[1];
        let mut max_y = vertices[1];
        let mut min_z = vertices[2];
        let mut max_z = vertices[2];
        
        for i in (0..vertices.len()).step_by(mesh.num_props() as usize) {
            let x = vertices[i];
            let y = vertices[i + 1];
            let z = vertices[i + 2];
            
            min_x = min_x.min(x);
            max_x = max_x.max(x);
            min_y = min_y.min(y);
            max_y = max_y.max(y);
            min_z = min_z.min(z);
            max_z = max_z.max(z);
        }
        
        let size_x = max_x - min_x;
        let size_y = max_y - min_y;
        let size_z = max_z - min_z;
        let volume = size_x * size_y * size_z;
        
        println!("包围盒: ({:.2},{:.2},{:.2}) 到 ({:.2},{:.2},{:.2})", 
                 min_x, min_y, min_z, max_x, max_y, max_z);
        println!("尺寸: {:.2} x {:.2} x {:.2}", size_x, size_y, size_z);
        println!("近似体积: {:.2}", volume);
    }
    println!();
}

fn test_basic_geometries() {
    println!("🔍 测试基本几何体生成");
    println!("=" * 50);
    
    // 测试球体
    let sphere = Manifold::sphere(1.0, 32);
    print_mesh_info(&sphere, "球体 (半径=1.0, 分段=32)");
    
    // 测试立方体
    let cube = Manifold::cube(2.0, 2.0, 2.0);
    print_mesh_info(&cube, "立方体 (2x2x2)");
    
    // 测试圆柱体
    let cylinder = Manifold::cylinder(1.0, 1.0, 2.0, 32);
    print_mesh_info(&cylinder, "圆柱体 (半径=1.0, 高度=2.0, 分段=32)");
}

fn test_boolean_operations() {
    println!("🔍 测试布尔运算");
    println!("=" * 50);
    
    // 创建两个相交的球体
    let sphere1 = Manifold::sphere(1.0, 32);
    let sphere2 = Manifold::sphere(1.0, 32).translate(1.0, 0.0, 0.0);
    
    print_mesh_info(&sphere1, "球体1 (原点)");
    print_mesh_info(&sphere2, "球体2 (平移 x=1.0)");
    
    // 测试并集
    println!("--- 并集运算 ---");
    let union_result = sphere1.union(&sphere2);
    print_mesh_info(&union_result, "并集结果");
    
    // 测试交集
    println!("--- 交集运算 ---");
    let intersection_result = sphere1.intersection(&sphere2);
    print_mesh_info(&intersection_result, "交集结果");
    
    // 测试差集
    println!("--- 差集运算 ---");
    let difference_result = sphere1.difference(&sphere2);
    print_mesh_info(&difference_result, "差集结果");
}

fn test_overlapping_cubes() {
    println!("🔍 测试重叠立方体");
    println!("=" * 50);
    
    // 创建两个重叠的立方体
    let cube1 = Manifold::cube(2.0, 2.0, 2.0);
    let cube2 = Manifold::cube(2.0, 2.0, 2.0).translate(1.0, 0.0, 0.0);
    
    print_mesh_info(&cube1, "立方体1 (原点)");
    print_mesh_info(&cube2, "立方体2 (平移 x=1.0)");
    
    // 理论重叠体积应该是 1.0 * 2.0 * 2.0 = 4.0
    println!("理论重叠体积: 4.0");
    
    // 测试交集
    let intersection_result = cube1.intersection(&cube2);
    print_mesh_info(&intersection_result, "交集结果");
    
    // 测试并集
    let union_result = cube1.union(&cube2);
    print_mesh_info(&union_result, "并集结果");
    
    // 理论并集体积应该是 8.0 + 8.0 - 4.0 = 12.0
    println!("理论并集体积: 12.0");
}

fn test_non_intersecting_objects() {
    println!("🔍 测试不相交对象");
    println!("=" * 50);
    
    // 创建两个不相交的球体
    let sphere1 = Manifold::sphere(0.8, 16).translate(-3.0, 0.0, 0.0);
    let sphere2 = Manifold::sphere(0.8, 16).translate(3.0, 0.0, 0.0);
    
    print_mesh_info(&sphere1, "球体1 (x=-3.0)");
    print_mesh_info(&sphere2, "球体2 (x=3.0)");
    
    // 交集应该为空
    let intersection_result = sphere1.intersection(&sphere2);
    print_mesh_info(&intersection_result, "交集结果 (应该为空)");
    
    // 并集应该包含两个球体
    let union_result = sphere1.union(&sphere2);
    print_mesh_info(&union_result, "并集结果");
}

fn test_complex_operations() {
    println!("🔍 测试复杂布尔运算");
    println!("=" * 50);
    
    // 创建复杂的几何组合
    let sphere = Manifold::sphere(1.0, 32);
    let cube = Manifold::cube(1.5, 1.5, 1.5).translate(0.5, 0.5, 0.5);
    let cylinder = Manifold::cylinder(0.6, 0.6, 2.0, 24).translate(-0.5, 0.0, 0.0);
    
    print_mesh_info(&sphere, "球体");
    print_mesh_info(&cube, "立方体 (平移)");
    print_mesh_info(&cylinder, "圆柱体 (平移)");
    
    // 执行复杂的布尔运算: (球体 ∪ 立方体) - 圆柱体
    let step1 = sphere.union(&cube);
    print_mesh_info(&step1, "步骤1: 球体 ∪ 立方体");
    
    let final_result = step1.difference(&cylinder);
    print_mesh_info(&final_result, "最终结果: (球体 ∪ 立方体) - 圆柱体");
}

fn main() {
    println!("🚀 Manifold-RS 原生版本布尔运算测试");
    println!("这个测试将提供基准数据，用于与 WASM 版本对比");
    println!();
    
    test_basic_geometries();
    test_boolean_operations();
    test_overlapping_cubes();
    test_non_intersecting_objects();
    test_complex_operations();
    
    println!("✅ 所有测试完成！");
    println!();
    println!("📋 使用说明:");
    println!("1. 将这些结果与 WASM 版本的输出进行对比");
    println!("2. 重点关注包围盒尺寸和体积的差异");
    println!("3. 检查布尔运算结果的合理性");
    println!("4. 验证边界情况的处理");
}
