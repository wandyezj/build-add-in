#!/usr/bin/env bash

# Stop on failed commands, unset variables, or failures within pipelines.
set -euo pipefail

# Resolve the project location independently of the caller's working directory.
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Use the CI runner's temporary directory, or the local build directory.
build_dir="${RUNNER_TEMP:-$script_dir/build}/envelope-build"

# Build an unsigned Release app, keeping products and intermediates in the build directory.
xcodebuild \
    -project "$script_dir/Build Add-In.xcodeproj" \
    -target "Build Add-In" \
    -configuration Release \
    -sdk macosx \
    CONFIGURATION_BUILD_DIR="$build_dir/products" \
    OBJROOT="$build_dir/intermediates" \
    SYMROOT="$build_dir/build" \
    CODE_SIGNING_ALLOWED=NO \
    build

# Stage the DMG contents in a unique directory and remove it even if packaging fails.
dmg_dir="$(mktemp -d "$build_dir/dmg.XXXXXX")"
trap 'rm -rf "$dmg_dir"' EXIT

# Copy the app bundle while preserving its metadata and resource forks.
ditto "$build_dir/products/Build Add-In.app" "$dmg_dir/Build Add-In.app"
# Include an Applications shortcut for drag-and-drop installation.
ln -s /Applications "$dmg_dir/Applications"

# Create a compressed, read-only DMG, replacing any previous image at the output path.
hdiutil create \
    -volname "Build Add-In" \
    -srcfolder "$dmg_dir" \
    -format UDZO \
    -ov \
    "$build_dir/Build Add-In.dmg"
