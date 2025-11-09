/* tslint:disable */
/* eslint-disable */
/**
 * WASM 模块初始化
 */
export function wasm_main(): void;
/**
 * WASM 几何体演示类
 */
export class DemoManifold {
  private constructor();
  free(): void;
  /**
   * 创建球体
   */
  static sphere(radius: number, segments: number): DemoManifold;
  /**
   * 创建立方体
   */
  static cube(size: number): DemoManifold;
  /**
   * 创建指定尺寸的立方体
   */
  static cube_with_dimensions(x_size: number, y_size: number, z_size: number): DemoManifold;
  /**
   * 创建圆柱体
   */
  static cylinder(radius: number, height: number, segments: number): DemoManifold;
  /**
   * 获取网格数据
   */
  to_mesh(): DemoMeshData;
  /**
   * 平移
   */
  translate(x: number, y: number, z: number): DemoManifold;
  /**
   * 缩放
   */
  scale(x: number, y: number, z: number): DemoManifold;
  /**
   * 改进的并集操作（基于实际几何合并）
   */
  union(other: DemoManifold): DemoManifold;
  /**
   * 改进的交集操作（基于重叠区域的实现）
   */
  intersection(other: DemoManifold): DemoManifold;
  /**
   * 改进的差集操作（基于位置的简化实现）
   */
  difference(other: DemoManifold): DemoManifold;
}
/**
 * 网格数据结构
 */
export class DemoMeshData {
  private constructor();
  free(): void;
  readonly vertices: Float32Array;
  readonly indices: Uint32Array;
  readonly num_props: number;
  readonly vertex_count: number;
  readonly triangle_count: number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
  readonly memory: WebAssembly.Memory;
  readonly __wbg_demomeshdata_free: (a: number, b: number) => void;
  readonly demomeshdata_vertices: (a: number) => [number, number];
  readonly demomeshdata_indices: (a: number) => [number, number];
  readonly demomeshdata_num_props: (a: number) => number;
  readonly demomeshdata_vertex_count: (a: number) => number;
  readonly demomeshdata_triangle_count: (a: number) => number;
  readonly __wbg_demomanifold_free: (a: number, b: number) => void;
  readonly demomanifold_sphere: (a: number, b: number) => number;
  readonly demomanifold_cube: (a: number) => number;
  readonly demomanifold_cube_with_dimensions: (a: number, b: number, c: number) => number;
  readonly demomanifold_cylinder: (a: number, b: number, c: number) => number;
  readonly demomanifold_to_mesh: (a: number) => number;
  readonly demomanifold_translate: (a: number, b: number, c: number, d: number) => number;
  readonly demomanifold_scale: (a: number, b: number, c: number, d: number) => number;
  readonly demomanifold_union: (a: number, b: number) => number;
  readonly demomanifold_intersection: (a: number, b: number) => number;
  readonly demomanifold_difference: (a: number, b: number) => number;
  readonly wasm_main: () => void;
  readonly __wbindgen_free: (a: number, b: number, c: number) => void;
  readonly __wbindgen_malloc: (a: number, b: number) => number;
  readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
  readonly __wbindgen_export_3: WebAssembly.Table;
  readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;
/**
* Instantiates the given `module`, which can either be bytes or
* a precompiled `WebAssembly.Module`.
*
* @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
*
* @returns {InitOutput}
*/
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
* If `module_or_path` is {RequestInfo} or {URL}, makes a request and
* for everything else, calls `WebAssembly.instantiate` directly.
*
* @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
*
* @returns {Promise<InitOutput>}
*/
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
