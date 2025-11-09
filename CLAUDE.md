# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Building the Library

**Standard Build (Native Rust + C++):**
```bash
cargo build
cargo build --release
```

**WASM Build:**
```bash
./build-wasm.sh --dev        # Debug WASM build
./build-wasm.sh --release    # Release WASM build
./build-wasm.sh --serve      # Build and start development server
```

**Examples:**
```bash
cargo run --example write_stl      # Generate STL output
cargo run --example write_ply      # Generate PLY output  
cargo run --example bevy --features bevy_example  # Bevy visualization example
cargo run --example compare_boolean # Boolean operations comparison
```

**Testing:**
```bash
cargo test
cargo test --features wasm         # WASM-specific tests
```

**Development Server (for WASM):**
```bash
cd web && python3 -m http.server 8000
# OR
./build-wasm.sh --serve
```

### Cleaning
```bash
cargo clean                        # Clean Rust artifacts
./build-wasm.sh --clean            # Clean WASM build
./build-wasm.sh --clean-all        # Clean all build artifacts
```

## Architecture

### High-Level Structure

This is a Rust wrapper for the Manifold C++ geometric library, supporting both native and WebAssembly targets.

**Core Components:**
- **src/lib.rs**: Main library entry point with conditional compilation for WASM/native
- **src/manifold_rs.h/.cpp**: C++ bridge implementation using cxx for FFI
- **src/wasm_demo.rs**: Pure Rust WASM demonstration module (no C++ dependencies)
- **src/output.rs**: Output utilities for mesh data (STL, PLY formats)

### Target-Specific Architecture

**Native (Desktop) Architecture:**
- Uses C++ Manifold library via cxx bridge
- Builds GLM (OpenGL Mathematics) and Manifold C++ libraries via CMake
- Full geometric operations: boolean ops, extrusion, revolution, smoothing
- Mesh conversion between Rust and C++ representations

**WASM Architecture:**  
- Pure Rust implementation in `wasm_demo.rs` 
- No C++ dependencies (avoids WASM compilation complexity)
- Simplified geometric operations for demonstration purposes
- Direct mesh generation algorithms for basic shapes

### Key Data Types

**Native Mode:**
- `Manifold`: Wrapper around C++ manifold object
- `Mesh`: Wrapper around C++ mesh with vertices/indices
- `Polygons`: 2D polygon collections from slicing operations

**WASM Mode:**
- `DemoManifold`: Pure Rust geometric operations
- `DemoMeshData`: Simplified mesh representation
- Serializable with serde for JavaScript interop

### Feature Flags

- `default = ["output", "bevy_example"]`
- `output`: Enables cgmath integration and mesh output utilities
- `wasm`: Enables WASM bindings and pure Rust implementation
- `bevy_example`: Bundles Bevy engine for 3D visualization examples

### Build System Details

**Native Build Process:**
1. CMake builds GLM library to `OUT_DIR/build/glm`
2. CMake builds Manifold library with specific configuration flags
3. cxx-build compiles C++ bridge code linking against built libraries
4. Links static libraries: manifold, Clipper2

**WASM Build Process:**
1. Skips C++ compilation entirely for `wasm32` targets
2. Uses wasm-pack for building WebAssembly modules  
3. Generates JavaScript bindings and TypeScript definitions
4. Copies artifacts to `web/pkg/` for serving

### Boolean Operations Implementation

**Native**: True CSG operations via Manifold C++ library
**WASM**: Simplified approximations for demonstration:
- Union: Mesh combination
- Intersection: Bounding box overlap approximation  
- Difference: Scaling-based simulation

### Development Patterns

When adding new functionality:
1. Add to C++ header `manifold_rs.h` if extending native capabilities
2. Implement in `manifold_rs.cpp` with proper error handling
3. Add Rust wrapper in `lib.rs` within the `ffi` module
4. Consider WASM compatibility - add pure Rust version to `wasm_demo.rs` if needed
5. Test both native and WASM builds

The codebase uses conditional compilation extensively (`#[cfg(target_arch = "wasm32")]`) to maintain single-source support for both targets while accommodating their different capabilities and constraints.