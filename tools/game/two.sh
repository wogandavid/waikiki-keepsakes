#!/bin/bash
# two.sh a b : run two play scenarios side by side and print what they said
S=out; for a in "$@"; do timeout 100 node play.mjs $a > "$S/o_${a// /_}" 2>&1 & done; wait; for a in "$@"; do echo "== $a"; grep -v "info\]" "$S/o_${a// /_}" | grep -v '^[0-9]* .*{"x"' | cut -c1-${CUT:-330}; done
