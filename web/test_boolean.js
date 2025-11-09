// 布尔运算测试脚本
import init, { DemoManifold } from './pkg/manifold_rs.js';

class BooleanTestSuite {
    constructor() {
        this.wasmModule = null;
        this.testScenes = {};
        this.testResults = {};
    }

    async init() {
        try {
            this.log('🔄 初始化 WebAssembly 模块...');
            this.wasmModule = await init();
            this.log('✅ WebAssembly 模块初始化成功');
            return true;
        } catch (error) {
            this.log('❌ WebAssembly 模块初始化失败: ' + error.message);
            return false;
        }
    }

    log(message) {
        const statusLog = document.getElementById('status-log');
        const timestamp = new Date().toLocaleTimeString();
        statusLog.innerHTML += `<div>[${timestamp}] ${message}</div>`;
        statusLog.scrollTop = statusLog.scrollHeight;
        console.log(message);
    }

    createTestScene(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return null;

        // 创建场景
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf8f9fa);

        // 创建相机
        const camera = new THREE.PerspectiveCamera(
            50, 
            container.clientWidth / container.clientHeight, 
            0.1, 
            100
        );
        camera.position.set(4, 4, 4);

        // 创建渲染器
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.shadowMap.enabled = true;
        container.appendChild(renderer.domElement);

        // 创建控制器
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 2;

        // 添加光照
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        scene.add(directionalLight);

        // 渲染循环
        const animate = () => {
            requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        return { scene, camera, renderer, controls };
    }

    addMeshToScene(scene, manifold, color = 0x4ecdc4, wireframe = false) {
        try {
            const meshData = manifold.to_mesh();
            const vertices = meshData.vertices;
            const indices = meshData.indices;

            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));
            geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));
            geometry.computeVertexNormals();

            const material = new THREE.MeshLambertMaterial({ 
                color: color,
                wireframe: wireframe,
                transparent: true,
                opacity: wireframe ? 1.0 : 0.8
            });

            const mesh = new THREE.Mesh(geometry, material);
            scene.add(mesh);

            return {
                vertexCount: vertices.length / 3,
                triangleCount: indices.length / 3,
                mesh: mesh
            };
        } catch (error) {
            this.log(`❌ 添加网格失败: ${error.message}`);
            return null;
        }
    }

    updateGeometryInfo(testId, info) {
        const infoElement = document.getElementById(`test${testId}-info`);
        if (infoElement && info) {
            infoElement.innerHTML = `
                <div>顶点数: ${info.vertexCount}</div>
                <div>三角形数: ${info.triangleCount}</div>
            `;
        }
    }

    setTestResult(testId, success, message) {
        const resultElement = document.getElementById(`test${testId}-result`);
        if (resultElement) {
            resultElement.className = `test-result ${success ? 'success' : 'error'}`;
            resultElement.textContent = success ? `✅ ${message}` : `❌ ${message}`;
        }
        this.testResults[testId] = { success, message };
    }

    // 测试案例 1: 球体并集
    async runTest1() {
        this.log('🧪 开始测试 1: 球体并集');
        
        try {
            const testScene = this.createTestScene('test1-canvas');
            if (!testScene) throw new Error('无法创建测试场景');

            // 创建两个相交的球体
            const sphere1 = DemoManifold.sphere(1.0, 32);
            const sphere2 = DemoManifold.sphere(1.0, 32).translate(1.0, 0.0, 0.0);

            // 显示原始球体（半透明）
            this.addMeshToScene(testScene.scene, sphere1, 0xff6b6b, true);
            this.addMeshToScene(testScene.scene, sphere2, 0x4ecdc4, true);

            // 执行并集操作
            const startTime = performance.now();
            const unionResult = sphere1.union(sphere2);
            const endTime = performance.now();

            // 显示结果
            const info = this.addMeshToScene(testScene.scene, unionResult, 0xfeca57);
            this.updateGeometryInfo(1, info);

            const executionTime = (endTime - startTime).toFixed(2);
            this.setTestResult(1, true, `并集操作完成，耗时 ${executionTime}ms`);
            this.log(`✅ 测试 1 完成: 并集操作耗时 ${executionTime}ms`);

        } catch (error) {
            this.setTestResult(1, false, `测试失败: ${error.message}`);
            this.log(`❌ 测试 1 失败: ${error.message}`);
        }
    }

    // 测试案例 2: 立方体交集
    async runTest2() {
        this.log('🧪 开始测试 2: 立方体交集');
        
        try {
            const testScene = this.createTestScene('test2-canvas');
            if (!testScene) throw new Error('无法创建测试场景');

            // 创建两个重叠的立方体
            const cube1 = DemoManifold.cube(2.0);
            const cube2 = DemoManifold.cube(2.0).translate(1.0, 1.0, 0.0);

            // 显示原始立方体（线框）
            this.addMeshToScene(testScene.scene, cube1, 0xff6b6b, true);
            this.addMeshToScene(testScene.scene, cube2, 0x4ecdc4, true);

            // 执行交集操作
            const startTime = performance.now();
            const intersectionResult = cube1.intersection(cube2);
            const endTime = performance.now();

            // 显示结果
            const info = this.addMeshToScene(testScene.scene, intersectionResult, 0x9b59b6);
            this.updateGeometryInfo(2, info);

            const executionTime = (endTime - startTime).toFixed(2);
            this.setTestResult(2, true, `交集操作完成，耗时 ${executionTime}ms`);
            this.log(`✅ 测试 2 完成: 交集操作耗时 ${executionTime}ms`);

        } catch (error) {
            this.setTestResult(2, false, `测试失败: ${error.message}`);
            this.log(`❌ 测试 2 失败: ${error.message}`);
        }
    }

    // 测试案例 3: 球体差集
    async runTest3() {
        this.log('🧪 开始测试 3: 球体差集');
        
        try {
            const testScene = this.createTestScene('test3-canvas');
            if (!testScene) throw new Error('无法创建测试场景');

            // 创建大球和小球
            const largeSphere = DemoManifold.sphere(1.5, 32);
            const smallSphere = DemoManifold.sphere(0.8, 32).translate(0.5, 0.0, 0.0);

            // 显示原始球体（线框）
            this.addMeshToScene(testScene.scene, largeSphere, 0xff6b6b, true);
            this.addMeshToScene(testScene.scene, smallSphere, 0x4ecdc4, true);

            // 执行差集操作
            const startTime = performance.now();
            const differenceResult = largeSphere.difference(smallSphere);
            const endTime = performance.now();

            // 显示结果
            const info = this.addMeshToScene(testScene.scene, differenceResult, 0xe74c3c);
            this.updateGeometryInfo(3, info);

            const executionTime = (endTime - startTime).toFixed(2);
            this.setTestResult(3, true, `差集操作完成，耗时 ${executionTime}ms`);
            this.log(`✅ 测试 3 完成: 差集操作耗时 ${executionTime}ms`);

        } catch (error) {
            this.setTestResult(3, false, `测试失败: ${error.message}`);
            this.log(`❌ 测试 3 失败: ${error.message}`);
        }
    }

    // 测试案例 4: 复杂组合
    async runTest4() {
        this.log('🧪 开始测试 4: 复杂组合');
        
        try {
            const testScene = this.createTestScene('test4-canvas');
            if (!testScene) throw new Error('无法创建测试场景');

            // 创建复杂的几何组合
            const sphere = DemoManifold.sphere(1.0, 32);
            const cube = DemoManifold.cube(1.5).translate(0.5, 0.5, 0.5);
            const cylinder = DemoManifold.cylinder(0.6, 2.0, 24).translate(-0.5, 0.0, 0.0);

            // 执行复杂的布尔运算
            const startTime = performance.now();
            const step1 = sphere.union(cube);
            const finalResult = step1.difference(cylinder);
            const endTime = performance.now();

            // 显示原始对象（线框）
            this.addMeshToScene(testScene.scene, sphere, 0xff6b6b, true);
            this.addMeshToScene(testScene.scene, cube, 0x4ecdc4, true);
            this.addMeshToScene(testScene.scene, cylinder, 0xf39c12, true);

            // 显示最终结果
            const info = this.addMeshToScene(testScene.scene, finalResult, 0x8e44ad);
            this.updateGeometryInfo(4, info);

            const executionTime = (endTime - startTime).toFixed(2);
            this.setTestResult(4, true, `复杂组合完成，耗时 ${executionTime}ms`);
            this.log(`✅ 测试 4 完成: 复杂组合耗时 ${executionTime}ms`);

        } catch (error) {
            this.setTestResult(4, false, `测试失败: ${error.message}`);
            this.log(`❌ 测试 4 失败: ${error.message}`);
        }
    }

    // 测试案例 5: 边界情况
    async runTest5() {
        this.log('🧪 开始测试 5: 边界情况');
        
        try {
            const testScene = this.createTestScene('test5-canvas');
            if (!testScene) throw new Error('无法创建测试场景');

            // 创建不相交的对象
            const sphere1 = DemoManifold.sphere(0.8, 32).translate(-2.0, 0.0, 0.0);
            const sphere2 = DemoManifold.sphere(0.8, 32).translate(2.0, 0.0, 0.0);

            // 显示原始对象
            this.addMeshToScene(testScene.scene, sphere1, 0xff6b6b, true);
            this.addMeshToScene(testScene.scene, sphere2, 0x4ecdc4, true);

            // 执行交集操作（应该没有结果）
            const startTime = performance.now();
            const intersectionResult = sphere1.intersection(sphere2);
            const endTime = performance.now();

            // 显示结果
            const info = this.addMeshToScene(testScene.scene, intersectionResult, 0x95a5a6);
            this.updateGeometryInfo(5, info);

            const executionTime = (endTime - startTime).toFixed(2);
            const isSmall = info && info.vertexCount < 50; // 检查结果是否很小
            this.setTestResult(5, isSmall, 
                isSmall ? `边界情况处理正确，耗时 ${executionTime}ms` : 
                         `边界情况处理可能有问题，耗时 ${executionTime}ms`);
            this.log(`✅ 测试 5 完成: 边界情况耗时 ${executionTime}ms`);

        } catch (error) {
            this.setTestResult(5, false, `测试失败: ${error.message}`);
            this.log(`❌ 测试 5 失败: ${error.message}`);
        }
    }

    // 测试案例 6: 性能测试
    async runTest6() {
        this.log('🧪 开始测试 6: 性能测试');
        
        try {
            const testScene = this.createTestScene('test6-canvas');
            if (!testScene) throw new Error('无法创建测试场景');

            // 创建高分辨率几何体
            const highResSphere = DemoManifold.sphere(1.0, 64);
            const highResCube = DemoManifold.cube(1.8).translate(0.5, 0.5, 0.5);

            // 执行性能测试
            const startTime = performance.now();
            const unionResult = highResSphere.union(highResCube);
            const endTime = performance.now();

            // 显示结果
            const info = this.addMeshToScene(testScene.scene, unionResult, 0x2ecc71);
            this.updateGeometryInfo(6, info);

            const executionTime = (endTime - startTime).toFixed(2);
            const isPerformant = executionTime < 100; // 100ms 以内认为性能良好
            this.setTestResult(6, isPerformant, 
                `高分辨率运算耗时 ${executionTime}ms ${isPerformant ? '(性能良好)' : '(性能需要优化)'}`);
            this.log(`✅ 测试 6 完成: 高分辨率运算耗时 ${executionTime}ms`);

        } catch (error) {
            this.setTestResult(6, false, `测试失败: ${error.message}`);
            this.log(`❌ 测试 6 失败: ${error.message}`);
        }
    }

    async runAllTests() {
        this.log('🚀 开始运行所有测试...');
        const startTime = performance.now();

        await this.runTest1();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        await this.runTest2();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        await this.runTest3();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        await this.runTest4();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        await this.runTest5();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        await this.runTest6();

        const totalTime = (performance.now() - startTime).toFixed(2);
        const successCount = Object.values(this.testResults).filter(r => r.success).length;
        const totalCount = Object.keys(this.testResults).length;
        
        this.log(`🏁 所有测试完成! 总耗时: ${totalTime}ms`);
        this.log(`📊 测试结果: ${successCount}/${totalCount} 通过`);
    }

    clearAllTests() {
        // 清空所有测试容器
        for (let i = 1; i <= 6; i++) {
            const container = document.getElementById(`test${i}-canvas`);
            if (container) {
                container.innerHTML = '';
            }
            
            const resultElement = document.getElementById(`test${i}-result`);
            if (resultElement) {
                resultElement.className = 'test-result';
                resultElement.textContent = '等待测试...';
            }
            
            const infoElement = document.getElementById(`test${i}-info`);
            if (infoElement) {
                infoElement.innerHTML = '';
            }
        }
        
        this.testResults = {};
        document.getElementById('status-log').innerHTML = '<div>📋 测试日志:</div><div>已清空，等待新的测试...</div>';
        this.log('🧹 所有测试结果已清空');
    }
}

// 全局测试实例
let testSuite;

// 全局函数
window.runAllTests = async () => {
    if (testSuite) {
        await testSuite.runAllTests();
    }
};

window.runSingleTest = async (testId) => {
    if (testSuite) {
        const methodName = `runTest${testId}`;
        if (typeof testSuite[methodName] === 'function') {
            await testSuite[methodName]();
        }
    }
};

window.clearAllTests = () => {
    if (testSuite) {
        testSuite.clearAllTests();
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
    testSuite = new BooleanTestSuite();
    const success = await testSuite.init();
    
    if (success) {
        testSuite.log('🎯 测试套件准备就绪，可以开始测试');
    } else {
        testSuite.log('❌ 测试套件初始化失败');
    }
});
