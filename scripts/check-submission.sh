#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
make check
printf '%s\n' 'Contrôles techniques terminés.' 'Avant dépôt : renseigner les contacts réels, répéter à deux et publier la synthèse sur Wiki AIR.'
