#!/bin/sh
set -eu
: "${EXAMPLE_OUT_DIR:?Set EXAMPLE_OUT_DIR to a dedicated output directory}"
EXAMPLE_LANG=zh pnpm exec rspress build -c example/rspress.config.mjs --base /rspress-plugin-annotation-words/
EXAMPLE_LANG=en EXAMPLE_OUT_DIR="$EXAMPLE_OUT_DIR/en" pnpm exec rspress build -c example/rspress.config.mjs --base /rspress-plugin-annotation-words/en/
touch "$EXAMPLE_OUT_DIR/.nojekyll"
