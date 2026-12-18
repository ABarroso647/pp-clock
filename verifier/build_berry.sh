#!/bin/sh
# Build a host Berry interpreter configured like the TC001 firmware:
# single-precision floats (BE_USE_SINGLE_FLOAT=1), 64-bit ints.
set -eu
DIR="$(cd "$(dirname "$0")" && pwd)"
BUILD="$DIR/.build"
SRC="$BUILD/berry-src"
BIN="$BUILD/berry"
if [ -x "$BIN" ]; then exit 0; fi
mkdir -p "$BUILD"
rm -rf "$SRC"
git clone -q https://github.com/berry-lang/berry.git "$SRC"
git -C "$SRC" checkout -q 9f6fbc97da31881e12391b1c2812bd0b33500c12
sed -i 's/#define BE_USE_SINGLE_FLOAT             0/#define BE_USE_SINGLE_FLOAT             1/' "$SRC/default/berry_conf.h"
sed -i 's/#define BE_DEBUG_VAR_INFO               1/#define BE_DEBUG_VAR_INFO               0/' "$SRC/default/berry_conf.h"
make -C "$SRC" -j4 CFLAGS='-Wall -Wextra -std=c99 -O2' LIBS='-lm' LFLAGS='' >/dev/null
cp "$SRC/berry" "$BIN"
