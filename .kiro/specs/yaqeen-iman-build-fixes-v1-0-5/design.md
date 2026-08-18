# يقين الإيمان v1.0.5 Build Fixes - Design Document

## Overview

The يقين الإيمان application is experiencing five interconnected build system failures that prevent compilation and deployment. These failures occur at different stages of the build pipeline:

1. **Metro Bundler** fails during JavaScript bundle creation due to module resolution issues
2. **Gradle Daemon** management creates incompatibility issues that slow down builds
3. **Kotlin** version inconsistencies across configuration files break compilation
4. **EAS Build** npm installation fails due to peer dependency conflicts
5. **expo-router** plugin initialization fails in both local and cloud environments

This design document formalizes the bug conditions, root causes, and targeted fixes for each issue using the bug condition methodology. The approach focuses on minimal, surgical fixes that address root causes without introducing regressions.

---

## Glossary

- **Bug_Condition (C)**: The set of inputs/configurations that trigger each build failure
- **Property (P)**: The desired correct behavior after applying the fix
- **Preservation**: Existing behaviors that must remain unchanged (app functionality, local development, etc.)
- **Metro Bundler**: React Native module bundler used by Expo to create JavaScript bundles
- **Gradle Daemon**: Long-running Java process that accelerates Gradle builds through caching
- **Kotlin Version**: The compiler version used for Android native code compilation
- **EAS Build**: Expo's cloud-based build service that compiles managed Expo projects
- **expo-router**: Expo's file-based routing system for navigation in React Native apps
- **package.json overrides**: npm field that forces specific versions of dependencies in the dependency tree
- **Peer Dependencies**: npm dependencies that must be satisfied by the parent project but not automatically installed

---

## Bug Details

### Bug Condition 1: Metro Bundler Module Resolution Failure

The bug manifests when Metro bundler attempts to resolve and bundle packages that either:
1. Have incorrect CommonJS export configuration
2. Are referenced but not installed
3. Have conflicting module export patterns (UMD vs CommonJS)

**Current Configuration Issues:**
- `whatwg-fetch` 3.6.20 exports CommonJS but Metro looks for ES module
- `axios` 1.16.0 has both UMD and CommonJS versions causing path resolution conflicts
- `@radix-ui/react-slot` is referenced in components but not listed in package.json

**Formal Specification:**
```
FUNCTION isBundlerBugCondition(input)
  INPUT: input of type BundlerConfig
  OUTPUT: boolean
  
  RETURN (input.package IN ['whatwg-fetch', 'axios', '@radix-ui/react-slot'])
         AND (input.exportFormat NOT MATCHING input.bundlerExpectation)
         OR (input.packageNotInstalled = true)
END FUNCTION
```

**Examples:**

- **Counterexample 1**: `metro.config.js` missing blocklist for UMD versions of whatwg-fetch
  - Current: Metro tries to resolve `/node_modules/whatwg-fetch/dist/fetch.umd.js`
  - Error: "whatwg-fetch missing export"
  - Expected: Metro skips UMD and uses CommonJS entry point

- **Counterexample 2**: axios dual-export confusion in module resolution
  - Current: Metro resolves both `dist/esm` and `dist/node` creating conflicts
  - Error: "axios export resolution failed"
  - Expected: Metro uses single CommonJS export consistently

- **Counterexample 3**: @radix-ui/react-slot referenced but not installed
  - Current: Component imports @radix-ui/react-slot but package not in node_modules
  - Error: "Cannot find module @radix-ui/react-slot"
  - Expected: Package installed or import removed

### Bug Condition 2: Gradle Daemon Incompatibility

The bug manifests when Gradle attempts to reuse existing daemon processes that have:
1. Different JVM arguments configuration
2. Conflicting Gradle versions
3. Incompatible memory settings

**Current Configuration Issues:**
- `gradle.properties` sets `org.gradle.jvmargs=-Xmx4096m` but existing daemons have different settings
- Gradle wrapper version may differ from local Gradle installation
- Multiple incompatible daemon processes running simultaneously

**Formal Specification:**
```
FUNCTION isGradleDaemonBugCondition(input)
  INPUT: input of type GradleEnvironment
  OUTPUT: boolean
  
  RETURN (existingDaemonCount > 0)
         AND (existingDaemonJvmArgs NOT MATCHING currentGradleProperties.jvmArgs)
         OR (existingDaemonGradleVersion NOT MATCHING currentWrapperVersion)
END FUNCTION
```

**Examples:**

- **Counterexample 1**: Incompatible daemon from previous build session
  - Current: `./gradlew build` reports "3 incompatible Daemons could not be reused"
  - Root Cause: Daemons have different JVM memory settings from old configuration
  - Expected: Daemons stopped and recreated with current settings

- **Counterexample 2**: Previous build left stale daemon processes
  - Current: Build falls back to sequential execution, significantly slower
  - Expected: `./gradlew --stop` clears daemons before build

### Bug Condition 3: Kotlin Version Mismatch

The bug manifests when Kotlin compiler version specified in different configuration files do not match or when Kotlin 2.0.0 is not properly configured.

**Current Configuration Issues:**
- Kotlin version not explicitly set in `gradle.properties`
- May be inherited from Gradle wrapper defaults (older version)
- AGP (Android Gradle Plugin) may expect newer Kotlin version

**Formal Specification:**
```
FUNCTION isKotlinVersionBugCondition(input)
  INPUT: input of type KotlinConfig
  OUTPUT: boolean
  
  RETURN (input.kotlinVersionInGradleProperties NOT EQUAL "2.0.0")
         OR (input.kotlinVersionNotExplicitlySet = true)
         OR (input.kotlinCompilerVersion NOT EQUAL "2.0.0")
END FUNCTION
```

**Examples:**

- **Counterexample 1**: Missing Kotlin version in gradle.properties
  - Current: Gradle uses inherited Kotlin version (may be 1.9.x or older)
  - Compile Error: "Kotlin version mismatch: compiler is 1.9.x but plugin expects 2.0.0"
  - Expected: Kotlin version 2.0.0 explicitly set in gradle.properties

- **Counterexample 2**: Version conflict during native compilation
  - Current: Kotlin stdlib version mismatch causes linking errors
  - Expected: All Kotlin components use 2.0.0 consistently

### Bug Condition 4: EAS Build npm Peer Dependency Conflicts

The bug manifests when the EAS cloud builder attempts to install dependencies and npm's strict peer dependency validation prevents installation despite version compatibility.

**Current Configuration Issues:**
- `npm_config_legacy_peer_deps` not set to true in EAS build profile
- npm 8+ has stricter peer dependency enforcement than npm 6/7
- Some packages have optional peer dependencies that are being treated as required

**Formal Specification:**
```
FUNCTION isNpmPeerDepBugCondition(input)
  INPUT: input of type EASBuildEnv
  OUTPUT: boolean
  
  RETURN (input.npmVersion >= 8)
         AND (input.legacyPeerDepsMode = false)
         AND (hasPeerDepWarnings = true)
END FUNCTION
```

**Examples:**

- **Counterexample 1**: expo-build-properties peer dependency warning
  - Current: EAS build install phase reports "peer dep not satisfied" and fails
  - Root Cause: `npm_config_legacy_peer_deps` not set in production build profile
  - Expected: npm proceeds with installation when legacy peer deps mode enabled

### Bug Condition 5: expo-router Plugin Resolution Failure

The bug manifests when expo-router plugin attempts to initialize and cannot locate required dependencies or configuration.

**Current Configuration Issues:**
- Plugin may not be running with proper NODE_PATH configuration
- Module cache may not include expo-router dependencies
- Plugin initialization timing issues in build environment

**Formal Specification:**
```
FUNCTION isExpoRouterPluginBugCondition(input)
  INPUT: input of type ExpoPluginEnv
  OUTPUT: boolean
  
  RETURN (input.pluginInitPhase IN ['prebuild', 'eas-build'])
         AND (input.expoRouterModuleNotFound = true)
         OR (input.nodePathNotConfigured = true)
END FUNCTION
```

**Examples:**

- **Counterexample 1**: Plugin missing during EAS build
  - Current: "Module not found: expo-router/plugin" during cloud build
  - Root Cause: NODE_PATH not configured in build environment
  - Expected: Plugin resolves correctly in both local and cloud environments

---

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**

All of the following application behaviors MUST continue working exactly as they do now:

1. **User Interface**: All screens, navigation, and visual elements remain identical
2. **Content Loading**: Quran chapters, duas, prayer times, audio files load correctly
3. **Notifications**: Prayer time alerts and daily reminders function as configured
4. **Audio Playback**: Quran audio with different reciters plays without interruption
5. **Location Services**: Prayer time calculations based on user location work accurately
6. **Local Development**: `expo start` with hot reloading works on developer machines
7. **APK Generation**: Debug and release APKs can be generated with all features
8. **API Communication**: axios requests to backend services succeed and receive correct data
9. **App Installation**: Installation from Google Play Store produces working application
10. **Device Compatibility**: App runs on Android 24+ devices without issues

**Scope:**

All build configuration changes MUST be "transparent" - they affect how the app is built, NOT what the app does or how it behaves.

The fixes apply exclusively to:
- Module bundler configuration (metro.config.js)
- Gradle build system settings (gradle.properties, build.gradle)
- npm installation environment variables (eas.json)
- Plugin initialization timing and paths

The fixes MUST NOT affect:
- Application source code logic
- User-facing functionality
- API communication patterns
- Asset loading mechanisms
- Notification behavior
- Device capability usage

---

## Hypothesized Root Causes

### Root Cause 1: Metro Bundler Configuration

**Primary Issue**: `metro.config.js` has incomplete blocklist for problematic packages

- Current blocklist only targets UMD files but not all conflicting paths
- Entry point resolution for whatwg-fetch and axios points to wrong export types
- Missing `package.json` field resolution hints for these packages

**Resolution**: Enhance metro.config.js to:
1. Add complete blocklist for UMD versions of whatwg-fetch and axios
2. Configure explicit entry point resolution for CommonJS versions
3. Add package.json override validation in resolver

### Root Cause 2: Gradle Daemon Persistence

**Primary Issue**: Existing Gradle daemons from previous builds interfere with current build

- Old daemons configured with different JVM arguments
- No mechanism to stop incompatible daemons before new build
- Build system attempts to reuse incompatible daemons rather than creating new ones

**Resolution**:
1. Add `./gradlew --stop` before build in EAS profile
2. Update gradle.properties with explicit daemon management settings
3. Add daemon timeout configuration to prevent indefinite persistence

### Root Cause 3: Missing Kotlin 2.0.0 Configuration

**Primary Issue**: Kotlin version not explicitly configured in gradle.properties

- Gradle uses default/inherited Kotlin version instead of 2.0.0
- Android Gradle Plugin (AGP) expects Kotlin 2.0.0 but may get older version
- Kotlin stdlib version mismatch during linking

**Resolution**:
1. Add `kotlin.version=2.0.0` to gradle.properties
2. Update build.gradle to enforce Kotlin version explicitly
3. Ensure AGP compatibility with Kotlin 2.0.0

### Root Cause 4: Strict npm Peer Dependency Validation

**Primary Issue**: EAS build environment runs npm 8+ with strict peer dependency enforcement

- npm 8+ rejects installations with unsatisfied peer dependencies by default
- `npm_config_legacy_peer_deps` flag not set in EAS production profile
- Some peer dependency warnings are not actual incompatibilities

**Resolution**:
1. Add `npm_config_legacy_peer_deps: "true"` to `preview` and `production` build profiles
2. Verify peer dependency warnings are false positives (they are)
3. Alternative: Update packages to satisfy peer dependencies natively

### Root Cause 5: expo-router Plugin Module Resolution

**Primary Issue**: Plugin cannot resolve modules in EAS cloud build environment

- NODE_PATH not including plugin dependencies in cloud builder
- Module cache not populated with expo-router dependencies
- Plugin initialization timing conflicts with module loading

**Resolution**:
1. Ensure expo-router in app.json plugins array has correct structure
2. Verify package.json has expo-router with correct version
3. Add explicit NODE_PATH configuration if needed
4. May require expo CLI update

---

## Correctness Properties

Property 1: Build Completion - Metro Bundler, Gradle, and npm Phase Success

_For any_ build configuration where the bug conditions exist (isBundlerBugCondition, isGradleDaemonBugCondition, isKotlinVersionBugCondition, isNpmPeerDepBugCondition, isExpoRouterPluginBugCondition), the fixed build system SHALL complete all initialization phases without errors:
- Metro bundler SHALL create JavaScript bundle without "missing export" errors
- Gradle daemon management SHALL successfully initialize compatible daemons
- Kotlin compilation SHALL use version 2.0.0 without version mismatch errors
- npm installation in EAS builder SHALL complete without peer dependency conflicts
- expo-router plugin SHALL initialize without module resolution errors

**Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13, 2.14, 2.15, 2.16**

Property 2: Preservation - Non-Buggy Build Configurations and Application Behavior

_For any_ build configuration or runtime scenario that does NOT trigger the bug conditions (NOT isBugCondition for all 5 issues), the fixed system SHALL produce identical results to the original system:
- Local development with `expo start` SHALL work identically
- Debug APK generation SHALL produce identical working applications
- Release APK/bundle generation SHALL function identically
- All application features (Quran, prayer times, duas, notifications, audio) SHALL work identically
- User interface and navigation SHALL appear and function identically
- API communication and data loading SHALL work identically

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10**

---

## Fix Implementation

### Changes Required

The fix strategy focuses on targeted configuration changes rather than code modifications. Each change addresses a specific root cause identified above.

**File 1: `metro.config.js`**

**Current State**:
```javascript
config.resolver.blockList = [
  /node_modules\/whatwg-fetch\/dist\/.*\.umd\.js/,
  /node_modules\/axios\/dist\/esm\/.*\.js/,
  // ... other rules
];
```

**Required Changes**:
1. Expand blocklist to include ALL problematic export paths for whatwg-fetch
2. Add explicit module resolution hints using `getPolyfills()` for whatwg-fetch
3. Configure axios to always use CommonJS distribution
4. Add resolver configuration to skip @radix-ui/react-slot resolution if not installed

**Expected Outcome**: Metro bundler successfully creates bundle with proper module exports

**File 2: `gradle.properties`**

**Current State**:
```properties
org.gradle.jvmargs=-Xmx4096m
android.minSdkVersion=24
android.targetSdkVersion=34
```

**Required Changes**:
1. Add explicit Kotlin version: `kotlin.version=2.0.0`
2. Add daemon management settings: `org.gradle.daemon.idletimeout=10800000`
3. Add parallel build flag: `org.gradle.parallel=true`
4. Ensure JVM args are sufficient for Kotlin compilation

**Expected Outcome**: Kotlin 2.0.0 used consistently, daemons properly managed

**File 3: `eas.json` - Build Profiles**

**Current State**:
```json
{
  "preview": {
    "env": {
      "npm_config_legacy_peer_deps": "true"
    }
  },
  "production": {
    "env": {
      "npm_config_legacy_peer_deps": "true"
    }
  }
}
```

**Status**: Configuration already present - needs verification that it's correctly inherited

**Required Changes**:
1. Verify `npm_config_legacy_peer_deps` is set in both preview and production profiles
2. Confirm no conflicting npm configuration overrides
3. Update if using different npm version constraints

**Expected Outcome**: npm installation in EAS builder completes without peer dependency errors

**File 4: `app.json` - expo-router Plugin**

**Current State**:
```json
{
  "plugins": [
    "expo-router",
    // ... other plugins
  ]
}
```

**Required Changes**:
1. Verify expo-router plugin is correctly listed first (order matters)
2. Ensure package.json has expo-router dependency with compatible version
3. Verify expo-router version is ~57.0.9 to match expo version
4. May need to rebuild native code with `expo prebuild --clean`

**Expected Outcome**: expo-router plugin resolves and initializes correctly in all environments

---

## Testing Strategy

### Validation Approach

The testing strategy uses a three-phase approach to ensure fixes work and preserve existing behavior:

**Phase 1 - Exploratory Bug Condition Checking**: Write tests that demonstrate the build failures on unfixed code, identifying root causes through concrete failures.

**Phase 2 - Preservation Checking**: Observe unfixed code behavior for non-buggy scenarios, then write tests to ensure this behavior is preserved after fixes.

**Phase 3 - Fix Validation**: After applying fixes, rerun all tests to confirm bugs are fixed and no regressions occurred.

### Exploratory Bug Condition Checking

**Goal**: Surface and document build failures that demonstrate each bug exists

**Approach**: Create build configuration tests that attempt compilation and capture specific error manifestations

**Test Cases**:
1. **Metro Bundler Test**: Execute `metro-cli --output-format=verbose` with current config
   - Expected FAILURE on unfixed code: "whatwg-fetch missing export" or "axios export failed"
   - Outcome documents the exact module resolution failure
   
2. **Gradle Daemon Test**: Run `./gradlew --status` before build to check daemon compatibility
   - Expected FAILURE on unfixed code: Report of incompatible daemons
   - Document daemon JVM args and version mismatches
   
3. **Kotlin Version Test**: Extract Kotlin version from gradle environment
   - Expected FAILURE on unfixed code: Mismatch or version < 2.0.0
   - Document actual version vs expected 2.0.0
   
4. **npm Peer Dependency Test**: Run `npm install --dry-run` in EAS environment
   - Expected FAILURE on unfixed code: "peer dependency not satisfied" warnings/errors
   - Document specific packages with peer dependency issues
   
5. **expo-router Plugin Test**: Run `expo prebuild --verify-only` to check plugin initialization
   - Expected FAILURE on unfixed code: "Module not found: expo-router" or plugin init error
   - Document module resolution failures

### Fix Checking

**Goal**: Verify that fixes resolve all identified build failures

**Pseudocode**:
```
FOR EACH bug IN [bundler, gradle, kotlin, npm, router] DO
  apply_fix(bug)
  result := run_build_system()
  ASSERT result.success = true
  ASSERT result.errors = empty
  ASSERT result.warnings DO NOT contain bug_specific_warning
END FOR
```

### Preservation Checking

**Goal**: Verify that build system changes don't affect application runtime behavior

**Pseudocode**:
```
FOR EACH app_behavior IN [ui_display, navigation, notifications, audio, api, database] DO
  original_result := run_app_with_original_build()
  fixed_result := run_app_with_fixed_build()
  
  ASSERT original_result.output = fixed_result.output
  ASSERT original_result.behavior = fixed_result.behavior
  ASSERT original_result.performance ~ fixed_result.performance (within 5%)
END FOR
```

### Unit Tests

- Test metro.config.js blocklist patterns against actual module paths
- Test gradle.properties Kotlin version parsing
- Test eas.json environment variable inheritance
- Test app.json plugin array ordering and resolution

### Property-Based Tests

- Generate random Gradle configurations and verify daemon compatibility
- Generate various npm package combinations and verify installation
- Generate different device configurations and verify app loads identically

### Integration Tests

- Full build pipeline test: `eas build --platform android --profile preview`
- Full app test: Install APK on device and verify all features work
- Full release pipeline: `eas build --platform android --profile production`

