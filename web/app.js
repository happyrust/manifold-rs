// Manifold-RS WebAssembly 演示应用
import init, { DemoManifold } from './pkg/manifold_rs.js';

class ManifoldApp {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.manifolds = [];
        this.meshes = [];
        this.wireframeMode = false;
        this.wasmModule = null;
    }

    async init() {
        try {
            this.showLoading(true);
            this.updateStatus('初始化 WebAssembly 模块...');
            
            // 初始化 WASM 模块
            this.wasmModule = await init();
            
            // 初始化 Three.js
            this.initThreeJS();
            
            // 设置事件监听器
            this.setupEventListeners();
            
            this.updateStatus('初始化完成！');
            this.showLoading(false);
            
            // 创建默认场景
            this.createDefaultScene();
            
        } catch (error) {
            console.error('初始化失败:', error);
            this.showError('初始化失败: ' + error.message);
            this.showLoading(false);
        }
    }

    initThreeJS() {
        const container = document.getElementById('canvas-container');
        
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xf0f0f0);
        
        // 创建相机
        this.camera = new THREE.PerspectiveCamera(
            75, 
            container.clientWidth / container.clientHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(5, 5, 5);
        
        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(this.renderer.domElement);
        
        // 创建控制器
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        
        // 添加光照
        this.setupLighting();
        
        // 添加网格
        this.addGrid();
        
        // 开始渲染循环
        this.animate();
        
        // 处理窗口大小变化
        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupLighting() {
        // 环境光
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        // 方向光
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // 点光源
        const pointLight = new THREE.PointLight(0xffffff, 0.5);
        pointLight.position.set(-10, 10, -10);
        this.scene.add(pointLight);
    }

    addGrid() {
        const gridHelper = new THREE.GridHelper(20, 20, 0x888888, 0xcccccc);
        this.scene.add(gridHelper);
        
        const axesHelper = new THREE.AxesHelper(5);
        this.scene.add(axesHelper);
    }

    setupEventListeners() {
        // 滑块值更新
        const sliders = document.querySelectorAll('input[type="range"]');
        sliders.forEach(slider => {
            const valueDisplay = document.getElementById(slider.id + '-value');
            slider.addEventListener('input', (e) => {
                if (valueDisplay) {
                    valueDisplay.textContent = parseFloat(e.target.value).toFixed(1);
                }
            });
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        const container = document.getElementById('canvas-container');
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }

    // 创建几何体的方法
    createSphere() {
        try {
            const radius = parseFloat(document.getElementById('sphere-radius').value);
            const segments = parseInt(document.getElementById('sphere-segments').value);
            
            this.updateStatus(`创建球体: 半径=${radius}, 分段=${segments}`);
            
            const manifold = DemoManifold.sphere(radius, segments);
            this.addManifoldToScene(manifold, 0xff6b6b);
            
            this.updateStatus('球体创建成功');
        } catch (error) {
            this.showError('创建球体失败: ' + error.message);
        }
    }

    createCube() {
        try {
            const size = parseFloat(document.getElementById('cube-size').value);
            
            this.updateStatus(`创建立方体: 尺寸=${size}`);
            
            const manifold = DemoManifold.cube(size);
            this.addManifoldToScene(manifold, 0x4ecdc4);
            
            this.updateStatus('立方体创建成功');
        } catch (error) {
            this.showError('创建立方体失败: ' + error.message);
        }
    }

    createCylinder() {
        try {
            const radius = parseFloat(document.getElementById('cylinder-radius').value);
            const height = parseFloat(document.getElementById('cylinder-height').value);
            
            this.updateStatus(`创建圆柱体: 半径=${radius}, 高度=${height}`);
            
            const manifold = DemoManifold.cylinder(radius, height, 32);
            this.addManifoldToScene(manifold, 0x45b7d1);
            
            this.updateStatus('圆柱体创建成功');
        } catch (error) {
            this.showError('创建圆柱体失败: ' + error.message);
        }
    }

    addManifoldToScene(manifold, color = 0x888888) {
        try {
            const meshData = manifold.to_mesh();
            const vertices = meshData.vertices;
            const indices = meshData.indices;
            
            // 创建 Three.js 几何体
            const geometry = new THREE.BufferGeometry();
            
            // 设置顶点位置
            const positions = new Float32Array(vertices);
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            
            // 设置索引
            geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));
            
            // 计算法线
            geometry.computeVertexNormals();
            
            // 创建材质
            const material = new THREE.MeshLambertMaterial({ 
                color: color,
                side: THREE.DoubleSide
            });
            
            // 创建网格
            const mesh = new THREE.Mesh(geometry, material);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            
            // 添加到场景
            this.scene.add(mesh);
            
            // 保存引用
            this.manifolds.push(manifold);
            this.meshes.push(mesh);
            
            console.log(`添加网格: ${vertices.length/3} 顶点, ${indices.length/3} 三角形`);
            
        } catch (error) {
            console.error('添加网格到场景失败:', error);
            throw error;
        }
    }

    // 布尔运算方法
    performUnion() {
        if (this.manifolds.length < 2) {
            this.showError('需要至少两个几何体才能执行并集运算');
            return;
        }
        
        try {
            this.updateStatus('执行并集运算...');
            const result = this.manifolds[0].union(this.manifolds[1]);
            this.clearScene();
            this.addManifoldToScene(result, 0x96ceb4);
            this.updateStatus('并集运算完成');
        } catch (error) {
            this.showError('并集运算失败: ' + error.message);
        }
    }

    performIntersection() {
        if (this.manifolds.length < 2) {
            this.showError('需要至少两个几何体才能执行交集运算');
            return;
        }
        
        try {
            this.updateStatus('执行交集运算...');
            const result = this.manifolds[0].intersection(this.manifolds[1]);
            this.clearScene();
            this.addManifoldToScene(result, 0xfeca57);
            this.updateStatus('交集运算完成');
        } catch (error) {
            this.showError('交集运算失败: ' + error.message);
        }
    }

    performDifference() {
        if (this.manifolds.length < 2) {
            this.showError('需要至少两个几何体才能执行差集运算');
            return;
        }
        
        try {
            this.updateStatus('执行差集运算...');
            const result = this.manifolds[0].difference(this.manifolds[1]);
            this.clearScene();
            this.addManifoldToScene(result, 0xff9ff3);
            this.updateStatus('差集运算完成');
        } catch (error) {
            this.showError('差集运算失败: ' + error.message);
        }
    }

    // 变换操作
    applyTransform() {
        if (this.manifolds.length === 0) {
            this.showError('没有几何体可以变换');
            return;
        }

        try {
            const x = parseFloat(document.getElementById('translate-x').value);
            const y = parseFloat(document.getElementById('translate-y').value);
            const z = parseFloat(document.getElementById('translate-z').value);

            this.updateStatus(`应用平移变换: (${x}, ${y}, ${z})`);

            const lastManifold = this.manifolds[this.manifolds.length - 1];
            const transformed = lastManifold.translate(x, y, z);

            this.clearScene();
            this.addManifoldToScene(transformed, 0x9b59b6);

            this.updateStatus('变换应用成功');
        } catch (error) {
            this.showError('变换应用失败: ' + error.message);
        }
    }

    // 渲染设置
    toggleWireframe() {
        this.wireframeMode = !this.wireframeMode;

        this.meshes.forEach(mesh => {
            mesh.material.wireframe = this.wireframeMode;
        });

        this.updateStatus(this.wireframeMode ? '已切换到线框模式' : '已切换到实体模式');
    }

    resetCamera() {
        this.camera.position.set(5, 5, 5);
        this.camera.lookAt(0, 0, 0);
        this.controls.reset();
        this.updateStatus('相机已重置');
    }

    exportMesh() {
        if (this.manifolds.length === 0) {
            this.showError('没有几何体可以导出');
            return;
        }

        try {
            const lastManifold = this.manifolds[this.manifolds.length - 1];
            const meshData = lastManifold.to_mesh();

            // 创建简单的 OBJ 格式数据
            let objData = '# Manifold-RS 导出的网格\n';

            // 添加顶点
            const vertices = meshData.vertices;
            for (let i = 0; i < vertices.length; i += 3) {
                objData += `v ${vertices[i]} ${vertices[i + 1]} ${vertices[i + 2]}\n`;
            }

            // 添加面
            const indices = meshData.indices;
            for (let i = 0; i < indices.length; i += 3) {
                objData += `f ${indices[i] + 1} ${indices[i + 1] + 1} ${indices[i + 2] + 1}\n`;
            }

            // 下载文件
            const blob = new Blob([objData], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'manifold_export.obj';
            a.click();
            URL.revokeObjectURL(url);

            this.updateStatus('网格已导出为 OBJ 文件');
        } catch (error) {
            this.showError('导出失败: ' + error.message);
        }
    }

    // 工具方法
    clearScene() {
        this.meshes.forEach(mesh => {
            this.scene.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
        });
        this.meshes = [];
        this.manifolds = [];
    }

    clearAll() {
        this.clearScene();
        this.updateStatus('场景已清空');
    }

    createDefaultScene() {
        // 创建一个默认的球体作为示例
        const manifold = DemoManifold.sphere(1.0, 32);
        this.addManifoldToScene(manifold, 0x667eea);
    }

    // UI 辅助方法
    updateStatus(message) {
        document.getElementById('status').textContent = message;
        console.log('状态:', message);
    }

    showLoading(show) {
        document.getElementById('loading').style.display = show ? 'block' : 'none';
    }

    showError(message) {
        console.error('错误:', message);
        this.updateStatus('错误: ' + message);
        
        // 显示错误消息
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = message;
        document.querySelector('.sidebar').appendChild(errorDiv);
        
        // 3秒后自动移除错误消息
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 3000);
    }
}

// 全局函数供 HTML 调用
let app;

window.createSphere = () => app.createSphere();
window.createCube = () => app.createCube();
window.createCylinder = () => app.createCylinder();
window.performUnion = () => app.performUnion();
window.performIntersection = () => app.performIntersection();
window.performDifference = () => app.performDifference();
window.applyTransform = () => app.applyTransform();
window.toggleWireframe = () => app.toggleWireframe();
window.resetCamera = () => app.resetCamera();
window.exportMesh = () => app.exportMesh();
window.clearAll = () => app.clearAll();

// 启动应用
document.addEventListener('DOMContentLoaded', async () => {
    app = new ManifoldApp();
    await app.init();
});
