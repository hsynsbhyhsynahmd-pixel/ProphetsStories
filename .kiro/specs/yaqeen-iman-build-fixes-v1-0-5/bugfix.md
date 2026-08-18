# يقين الإيمان Build Fixes v1.0.5 - Requirements Document

## Introduction

The يقين الإيمان mobile application (v1.0.5) is experiencing multiple interconnected build failures across Metro bundler, Gradle daemon management, Kotlin version configuration, EAS build pipeline, and module resolution. These issues prevent successful compilation and prevent deployment to Google Play Store. This requirements document captures the current defective behaviors, expected correct behaviors, and behaviors that must be preserved to avoid regressions.

---

## Bug Analysis

### Current Behavior (Defect)

**Build Issue #1: Metro Bundler Missing Exports**

1.1 WHEN Metro bundler attempts to process the bundled JavaScript packages THEN the system fails with "whatwg-fetch missing export" error, blocking bundle creation

1.2 WHEN Metro bundler processes axios library THEN the system fails with "axios missing export" error during module resolution

1.3 WHEN Metro bundler resolves @radix-ui/react-slot package THEN the system crashes with "module not found" error (package not installed but referenced)

1.4 WHEN `eas build --platform android` is executed THEN the Metro bundler throws these export/module resolution errors and the build fails at the bundling phase

**Build Issue #2: Gradle Daemon Incompatibility**

1.5 WHEN `./gradlew build` or `eas build` attempts to start Gradle tasks THEN the system reports "3 incompatible Daemons could not be reused" error

1.6 WHEN incompatible Gradle Daemons persist THEN the build process hangs or falls back to sequential single-daemon execution, causing significant time delays

1.7 WHEN Gradle daemons are in incompatible state THEN the build is unable to utilize parallel task execution, reducing build performance

**Build Issue #3: Kotlin Version Mismatch**

1.8 WHEN Gradle attempts to compile Kotlin code THEN the system fails with "Kotlin version mismatch" error

1.9 WHEN gradle.properties, build.gradle, and gradle-wrapper.properties have conflicting Kotlin versions THEN compilation fails and Kotlin plugins cannot initialize correctly

1.10 WHEN Kotlin version is not updated to 2.0.0 THEN the build system cannot compile native Android modules that depend on Kotlin stdlib

**Build Issue #4: EAS Build npm Peer Dependency Conflicts**

1.11 WHEN `eas build --platform android` installs dependencies in the EAS cloud builder THEN npm reports "peer dependency not satisfied" errors

1.12 WHEN the build environment tries to resolve peer dependencies during `npm install` THEN package resolution fails and build halts at the "Install dependencies" phase

1.13 WHEN legacy peer dependency warnings are treated as errors THEN npm refuses to proceed with installation despite the versions being compatible

**Build Issue #5: expo-router Plugin Resolution Failure**

1.14 WHEN expo-router plugin attempts to resolve during local development THEN the system fails with "Module not found" error for expo-router configuration

1.15 WHEN expo-router plugin runs during `eas build` THEN the plugin fails to locate module dependencies in the build environment

1.16 WHEN the development machine lacks proper plugin configuration THEN expo-router cannot process app routes and the build fails at the plugin initialization phase

### Expected Behavior (Correct)

**Build Issue #1: Metro Bundler Should Process All Packages Successfully**

2.1 WHEN Metro bundler processes whatwg-fetch package THEN the system SHALL locate and use the polyfilled export from package.json overrides without errors

2.2 WHEN Metro bundler processes axios package THEN the system SHALL correctly resolve the CommonJS export from the configured override version without bundle creation failure

2.3 WHEN Metro bundler encounters @radix-ui/react-slot reference THEN the system SHALL either resolve it from node_modules or skip gracefully with clear error message rather than crashing

2.4 WHEN `eas build --platform android` is executed THEN the bundling phase SHALL complete successfully, producing a valid JavaScript bundle file without Metro export/module resolution errors

**Build Issue #2: Gradle Daemon Compatibility Should Be Restored**

2.5 WHEN Gradle initializes build process THEN the system SHALL stop existing incompatible Gradle Daemons before starting new compatible ones

2.6 WHEN compatible Gradle Daemons are available THEN the build process SHALL reuse existing daemons, eliminating "could not be reused" errors

2.7 WHEN Gradle daemons are properly managed THEN the build system SHALL execute tasks in parallel, reducing overall build time by 40-60%

**Build Issue #3: Kotlin Version Should Be Consistent and Updated**

2.8 WHEN Gradle initialization phase runs THEN the system SHALL identify and use Kotlin version 2.0.0 consistently across all configuration files

2.9 WHEN Gradle compiles Kotlin code THEN the system SHALL use Kotlin 2.0.0 runtime and plugins without version mismatch errors

2.10 WHEN native Android modules require Kotlin stdlib THEN the system SHALL successfully compile all Kotlin dependencies using the configured 2.0.0 version

**Build Issue #4: EAS Build Should Install Dependencies Without Peer Dependency Errors**

2.11 WHEN `eas build --platform android` executes `npm install` in the cloud builder THEN npm SHALL complete dependency installation without peer dependency conflict errors

2.12 WHEN peer dependency warnings exist but are compatible THEN the system SHALL bypass strict peer dependency validation and proceed with installation

2.13 WHEN the build environment installs all dependencies THEN the "Install dependencies" phase SHALL complete successfully and transition to the next build phase

**Build Issue #5: expo-router Plugin Should Resolve Correctly**

2.14 WHEN expo-router plugin initializes during local development THEN the system SHALL locate all required module dependencies and process app routes without "Module not found" errors

2.15 WHEN expo-router plugin runs during `eas build` THEN the plugin configuration SHALL be properly persisted in the build environment and resolve all necessary modules

2.16 WHEN the development machine and build environment are properly configured THEN expo-router plugin SHALL complete initialization phase successfully and allow build to proceed to native compilation

### Unchanged Behavior (Regression Prevention)

**Behaviors That Must Continue Working**

3.1 WHEN the application runs on Android devices THEN the system SHALL CONTINUE TO display all UI features (Quran reading, prayer times, duas, etc.) exactly as before the fix

3.2 WHEN users interact with navigation in the app THEN the system SHALL CONTINUE TO route between screens correctly using expo-router without behavior change

3.3 WHEN the development server runs with `expo start` on local machine THEN the system SHALL CONTINUE TO accept file changes and hot-reload code without requiring full rebuild

3.4 WHEN Gradle builds for development/debugging THEN the system SHALL CONTINUE TO produce debuggable APK files with full debugging capabilities

3.5 WHEN npm dependencies are installed on local machine THEN the system SHALL CONTINUE TO resolve all packages and allow local development workflows to function

3.6 WHEN the app performs HTTP/HTTPS requests via axios THEN the system SHALL CONTINUE TO communicate with backend APIs without request handling changes

3.7 WHEN the app loads the Quran content, prayer times, duas database THEN the system SHALL CONTINUE TO load all static assets and content without data loss or format changes

3.8 WHEN users enable/disable notifications THEN the system SHALL CONTINUE TO respect user notification preferences without behavior modification

3.9 WHEN the app is installed from Google Play Store THEN the system SHALL CONTINUE TO function identically to APK installations without behavior differences

3.10 WHEN Android version is 24 or higher THEN the system SHALL CONTINUE TO run on all supported Android versions without OS compatibility changes

