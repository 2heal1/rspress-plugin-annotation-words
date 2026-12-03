#!/bin/sh
set -eu
: "${EXAMPLE_OUT_DIR:?Set EXAMPLE_OUT_DIR to a dedicated output directory}"
pnpm exec rspress build -c example/rspress.config.mjs --base /rspress-plugin-annotation-words/
touch "$EXAMPLE_OUT_DIR/.nojekyll"
