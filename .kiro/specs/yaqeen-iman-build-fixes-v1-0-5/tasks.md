# يقين الإيمان v1.0.5 Build Fixes - Implementation Plan

## Overview

This implementation plan follows the exploratory bugfix workflow: write tests to understand bugs on unfixed code, then implement fixes with confidence that they address the root causes.

**CRITICAL**: Follow this order precisely:
1. Write exploration tests (will FAIL on unfixed code - this is expected)
2. Write preservation tests (will PASS on unfixed code - establish baseline)
3. Implement fixes
4. Verify exploration tests now PASS
5. Verify preservation tests still PASS

---

## Phase 1: Exploratory Bug Condition Testing

- [ ] 1. Write Metro Bundler bug condition exploration test
  - **Property 1: Bug Condition** - Metro Bundler Module Resolution Failure
  - **CRITICAL**: This test MUST FAIL on unfixed code - failure confirms the bug exists
  - **GOAL**: Surface counterexamples that demonstrate the bundler cannot resolve whatwg-fetch, axios, and @radix-ui/react-slot
  - **Scoped PBT Approach**: Test with the exact problematic packages that trigger failures
  - Create test script that attempts Metro bundle with current metro.config.js:
    - Attempt to resolve whatwg-fetch/dist/fetch.umd.js (should be blocked but might not be)
    - Attempt to resolve axios/dist/esm modules (should use CommonJS but might conflict)
    - Attempt to resolve @radix-ui/react-slot (not installed, should fail)
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test FAILS with bundler errors (proves bug exists)
  - Document exact error messages from Metro bundler
  - Document module resolution paths that fail
  - Mark task complete when test is written, run, and failure is documented
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [ ] 2. Write Gradle Daemon bug condition exploration test
  - **Property 1: Bug Condition** - Gradle Daemon Incompatibility Detection
  - **CRITICAL**: This test MUST FAIL on unfixed code when incompatible daemons exist
  - **GOAL**: Surface Gradle daemon status and incompatibility issues
  - **Scoped PBT Approach**: Check daemon status with exact environment settings from gradle.properties
  - Create test script that runs `./gradlew --status` and `./gradlew --info` to extract:
    - Number of running Gradle daemons
    - JVM arguments for each daemon
    - Gradle version used by each daemon
    - Compare against current gradle.properties and gradle-wrapper.properties
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test documents daemon incompatibilities or "3 incompatible Daemons" message
  - Note: Daemon state depends on previous builds - document whatever state is found
  - Mark task complete when test is written and daemon status is documented
  - _Requirements: 1.5, 1.6, 1.7_

- [ ] 3. Write Kotlin version mismatch bug condition exploration test
  - **Property 1: Bug Condition** - Kotlin Version Configuration Mismatch
  - **CRITICAL**: This test MUST show version mismatch on unfixed code
  - **GOAL**: Extract Kotlin versions from all configuration files and identify discrepancies
  - **Scoped PBT Approach**: Parse configuration files to extract Kotlin version from multiple sources
  - Create test script that:
    - Extracts Kotlin version from gradle.properties (if defined)
    - Extracts Kotlin version from build.gradle files
    - Extracts Gradle version from gradle-wrapper.properties
    - Checks AGP (Android Gradle Plugin) expected Kotlin version
    - Compares all versions and identifies any mismatches or version < 2.0.0
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test documents missing Kotlin version in gradle.properties or version < 2.0.0
  - Mark task complete when test is written and version mismatch is documented
  - _Requirements: 1.8, 1.9, 1.10_

- [ ] 4. Write EAS npm peer dependency bug condition exploration test
  - **Property 1: Bug Condition** - npm Peer Dependency Resolution Failure
  - **CRITICAL**: This test MUST show peer dependency warnings on unfixed code
  - **GOAL**: Simulate EAS build environment and identify peer dependency conflicts
  - **Scoped PBT Approach**: Run npm with strict peer dependency checking and capture warnings
  - Create test script that:
    - Extracts npm version from current environment
    - Runs `npm install --dry-run --strict-peer-deps` to detect peer dependency issues
    - Checks if `npm_config_legacy_peer_deps` is set in eas.json for production profile
    - Documents which packages have unmet peer dependencies
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test shows peer dependency warnings or errors from packages like expo-build-properties
  - Mark task complete when test is written and peer dependency issues are documented
  - _Requirements: 1.11, 1.12, 1.13_

- [ ] 5. Write expo-router plugin bug condition exploration test
  - **Property 1: Bug Condition** - expo-router Module Resolution Failure
  - **CRITICAL**: This test MUST fail or show warnings on unfixed code
  - **GOAL**: Verify expo-router plugin initialization and module resolution
  - **Scoped PBT Approach**: Attempt plugin prebuild verification with current configuration
  - Create test script that:
    - Checks if expo-router is installed in node_modules
    - Verifies expo-router is listed in app.json plugins array
    - Attempts `expo prebuild --verify-only` (or equivalent) to check plugin loading
    - Documents any module resolution errors
    - Checks NODE_PATH configuration in build environment
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test documents plugin initialization warnings or module not found errors (if applicable)
  - Note: If no errors occur locally, this represents the baseline for the cloud build environment
  - Mark task complete when test is written and current state is documented
  - _Requirements: 1.14, 1.15, 1.16_

---

## Phase 2: Preservation Tests (Write Before Fix)

- [ ] 6. Write preservation property tests (BEFORE implementing fixes)
  - **Property 2: Preservation** - Build System Behavior Preservation
  - **IMPORTANT**: Follow observation-first methodology - observe unfixed code first, then write tests
  - **GOAL**: Capture current build system behavior for scenarios that don't trigger bugs
  - **Observation Phase**: 
    1. Test local development with `expo start` - verify hot reload works
    2. Run `eas build --profile development` - verify it produces a working APK
    3. Verify existing app installation works correctly
    4. Test navigation and core features in working app
  - **Write Property Tests Based on Observations**:
    - Property test 1: _For any_ non-buggy build configuration, `expo start` SHALL continue to work with hot reload
    - Property test 2: _For any_ build NOT triggering daemon incompatibility, Gradle build SHALL complete without "could not be reused" errors
    - Property test 3: _For any_ build where Kotlin version is already correct, compilation SHALL succeed without version mismatch errors
    - Property test 4: _For any_ build where peer dependencies are satisfied, npm installation SHALL complete without errors
    - Property test 5: _For any_ device with app installed, all features (Quran, prayers, duas) SHALL work identically
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10_

---

## Phase 3: Implementation

- [ ] 7. Fix Metro Bundler configuration for whatwg-fetch and axios

  - [ ] 7.1 Update metro.config.js - Enhance blocklist and resolver configuration
    - Open `metro.config.js`
    - Expand `config.resolver.blockList` to include complete paths:
      - Add `/node_modules\/whatwg-fetch\/(dist|lib)\/.*\.(umd|esm)\.js/` to block problematic exports
      - Add `/node_modules\/axios\/(dist\/esm|index\.esm)\/.*\.js/` to force CommonJS usage
    - Add module resolution configuration to handle CommonJS-only packages:
      ```javascript
      config.resolver.extraNodeModules = {
        'whatwg-fetch': require.resolve('whatwg-fetch'),
      };
      ```
    - Verify polyfills configuration if present
    - Test: Run `npx metro-cli` or `expo start` to verify no bundler errors
    - _Bug_Condition: isBundlerBugCondition from design_
    - _Expected_Behavior: Metro bundler processes packages without export errors_
    - _Preservation: Local development and existing app functionality_
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [ ] 7.2 Verify package.json overrides are correct
    - Confirm `package.json` has `"overrides"` field with:
      - `"whatwg-fetch": "^3.6.20"`
      - `"axios": "^1.16.0"`
    - Verify overrides force correct versions throughout dependency tree
    - Run `npm ls whatwg-fetch axios` to verify versions are correct
    - _Requirements: 2.1, 2.2_

  - [ ] 7.3 Install missing @radix-ui/react-slot if needed
    - Check if @radix-ui/react-slot is imported in any component
    - If imported: Run `npm install @radix-ui/react-slot`
    - If not imported: Remove any stray imports
    - Verify no bundler errors after this change
    - _Requirements: 2.3, 2.4_

- [ ] 8. Fix Gradle Daemon incompatibility

  - [ ] 8.1 Update gradle.properties with daemon management configuration
    - Open `gradle.properties`
    - Add/verify these lines exist:
      ```properties
      org.gradle.daemon.idletimeout=10800000
      org.gradle.parallel=true
      org.gradle.workers.max=4
      org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=512m
      ```
    - These settings ensure:
      - Daemon timeout of 3 hours (prevents stale daemons)
      - Parallel build execution
      - Controlled worker threads
      - Sufficient JVM memory
    - Save file
    - _Bug_Condition: isGradleDaemonBugCondition from design_
    - _Expected_Behavior: Gradle successfully manages compatible daemons_
    - _Requirements: 2.5, 2.6, 2.7_

  - [ ] 8.2 Create script to stop incompatible daemons before build
    - Create `scripts/stop-gradle-daemons.sh` (or `.bat` for Windows)
    - Script should run: `./gradlew --stop`
    - Add note that this script should be run before any build if "incompatible daemon" errors occur
    - For EAS builds: Consider adding to pre-build hook if possible
    - Document this solution
    - _Requirements: 2.5, 2.6_

- [ ] 9. Fix Kotlin version configuration

  - [ ] 9.1 Update gradle.properties with explicit Kotlin 2.0.0 version
    - Open `gradle.properties`
    - Add this line if not present:
      ```properties
      kotlin.version=2.0.0
      ```
    - Verify no other Kotlin version is defined elsewhere
    - Save file
    - _Bug_Condition: isKotlinVersionBugCondition from design_
    - _Expected_Behavior: Kotlin 2.0.0 used consistently across all compilation_
    - _Requirements: 2.8, 2.9, 2.10_

  - [ ] 9.2 Verify Android build.gradle uses Kotlin 2.0.0
    - Open `android/app/build.gradle`
    - Search for any hardcoded Kotlin version (should be removed in favor of gradle.properties)
    - If found, replace with reference to `project.ext.kotlin_version`
    - Verify AGP (Android Gradle Plugin) version is compatible with Kotlin 2.0.0
    - Run `./gradlew tasks` to verify Kotlin plugin loads correctly
    - _Requirements: 2.8, 2.9, 2.10_

- [ ] 10. Fix npm peer dependency conflicts in EAS build

  - [ ] 10.1 Verify eas.json has npm legacy peer deps flag
    - Open `eas.json`
    - Verify `preview` build profile has:
      ```json
      "env": {
        "npm_config_legacy_peer_deps": "true"
      }
      ```
    - Verify `production` build profile has the same setting
    - Add if missing
    - Save file
    - _Bug_Condition: isNpmPeerDepBugCondition from design_
    - _Expected_Behavior: npm completes installation without peer dependency errors_
    - _Requirements: 2.11, 2.12, 2.13_

  - [ ] 10.2 Test npm installation with strict peer deps checking
    - Run: `npm install --dry-run` to verify no critical errors
    - Run: `npm ls` to view full dependency tree
    - Document any warnings (they should be acceptable)
    - _Requirements: 2.11, 2.12_

- [ ] 11. Fix expo-router plugin resolution

  - [ ] 11.1 Verify app.json expo-router configuration
    - Open `app.json`
    - Verify `plugins` array has `expo-router` listed:
      ```json
      "plugins": [
        "expo-router",
        // other plugins
      ]
      ```
    - Ensure expo-router is first in the plugins array (order matters)
    - Save file
    - _Bug_Condition: isExpoRouterPluginBugCondition from design_
    - _Expected_Behavior: expo-router plugin resolves and initializes correctly_
    - _Requirements: 2.14, 2.15, 2.16_

  - [ ] 11.2 Verify package.json has expo-router dependency
    - Open `package.json`
    - Verify `expo-router` is in dependencies with version ~57.0.9:
      ```json
      "expo-router": "~57.0.9"
      ```
    - Run `npm list expo-router` to verify installation
    - If missing or wrong version: Run `npm install expo-router@~57.0.9`
    - _Requirements: 2.14, 2.15, 2.16_

  - [ ] 11.3 Rebuild native code if needed
    - If there are lingering issues after config changes, run:
      ```bash
      expo prebuild --clean --platform android
      ```
    - This rebuilds the native Android code with fresh configuration
    - Verify no errors during prebuild
    - _Requirements: 2.14, 2.15, 2.16_

---

## Phase 4: Verification

- [ ] 12. Verify exploration tests now PASS (Bug Condition tests)
  - **Property 1: Expected Behavior** - All Bug Conditions Fixed
  - **CRITICAL**: Re-run the SAME exploration tests from Phase 1 (tasks 1-5) - do NOT write new tests
  - The tests from Phase 1 encoded the expected behavior
  - When these tests PASS, it confirms the bugs are fixed
  - Run test: Metro Bundler test (from task 1) - should now PASS
  - Run test: Gradle Daemon test (from task 2) - should now PASS
  - Run test: Kotlin version test (from task 3) - should now PASS
  - Run test: npm peer dependency test (from task 4) - should now PASS
  - Run test: expo-router plugin test (from task 5) - should now PASS
  - **EXPECTED OUTCOME**: All 5 tests PASS (confirms bugs are fixed)
  - If any test FAILS: Investigate failure, review fix, and reapply if needed
  - _Requirements: Expected Behavior Properties from design_

- [ ] 13. Verify preservation tests still PASS (No Regressions)
  - **Property 2: Preservation** - Existing Behaviors Unchanged
  - **CRITICAL**: Re-run the SAME preservation tests from Phase 2 (task 6) - do NOT write new tests
  - The tests from Phase 2 captured baseline behavior
  - When these tests still PASS, it confirms no regressions occurred
  - Run all preservation tests from task 6
  - Test local development: Run `expo start` and verify hot reload works
  - Test app functionality: Install APK and verify Quran, prayers, duas work
  - **EXPECTED OUTCOME**: All preservation tests PASS
  - If any test FAILS: Investigate regression, identify cause in fixes, apply targeted correction
  - _Requirements: Preservation Requirements from design_

- [ ] 14. Execute full build pipeline

  - [ ] 14.1 Build APK locally
    - Run: `eas build --platform android --profile preview`
    - Monitor build progress in EAS dashboard
    - **EXPECTED OUTCOME**: Build completes successfully
    - Download APK when ready
    - _Requirements: 2.1-2.16_

  - [ ] 14.2 Install APK on test device
    - Install downloaded APK on Android device (API 24+)
    - **EXPECTED OUTCOME**: App installs without errors
    - _Requirements: 3.1, 3.4_

  - [ ] 14.3 Test all major features on installed app
    - Test Quran reading and audio playback
    - Test prayer time calculation and notifications
    - Test duas and adhkaar lookup
    - Test navigation between all screens
    - Test settings and preferences
    - **EXPECTED OUTCOME**: All features work identically to before fixes
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 3.6, 3.7, 3.8_

- [ ] 15. Build production release for Google Play Store

  - [ ] 15.1 Build App Bundle for production
    - Run: `eas build --platform android --profile production`
    - Monitor build progress
    - **EXPECTED OUTCOME**: App Bundle builds successfully
    - _Requirements: 2.1-2.16_

  - [ ] 15.2 Download and verify App Bundle
    - Download App Bundle from EAS when ready
    - Verify file size is reasonable (typically 20-50MB for React Native apps)
    - Rename/store in safe location
    - _Requirements: All_

  - [ ] 15.3 Update version number in app.json
    - Current version is 1.0.5 (already correct)
    - Verify versionCode increments: Update to appropriate number if needed
    - Save file
    - _Requirements: N/A (version already set)_

- [ ] 16. Checkpoint - All tests pass, ready for release
  - [ ] Ensure all exploration tests PASS (bugs are fixed)
  - [ ] Ensure all preservation tests PASS (no regressions)
  - [ ] Ensure APK builds and installs successfully
  - [ ] Ensure all app features work correctly on test device
  - [ ] Ensure production App Bundle builds successfully
  - [ ] Review changes to configuration files
  - **STATUS**: Ready for upload to Google Play Store
  - Document any issues found and resolutions applied
  - Ask the user if they have questions or concerns before proceeding to Store upload

---

## Success Criteria

✅ **Metro Bundler**: Bundle creates without "missing export" errors
✅ **Gradle Daemons**: No "incompatible daemons" errors, faster parallel builds
✅ **Kotlin Version**: Kotlin 2.0.0 used consistently, no version mismatch errors
✅ **npm Peer Dependencies**: npm install completes in EAS without peer dep conflicts
✅ **expo-router**: Plugin initializes correctly in both local and cloud environments
✅ **App Features**: All Quran, prayer times, duas, notifications, audio work identically
✅ **Performance**: Build time improves due to proper daemon management
✅ **Compatibility**: App runs on Android 24+ devices without issues
✅ **Release Ready**: App Bundle ready for Google Play Store upload

