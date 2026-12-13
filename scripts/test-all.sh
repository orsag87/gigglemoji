#!/bin/sh
# Runs the whole test suite three times in a row (unit + browser + end-to-end on 3 devices).
set -e
cd "$(dirname "$0")/.."
npm run build >/dev/null
for i in 1 2 3; do
  echo "===== RUN $i ====="
  npx vitest run 2>&1 | grep -E "Test Files|Tests "
  npx playwright test 2>&1 | grep -E "passed|failed|flaky|✘"
done
