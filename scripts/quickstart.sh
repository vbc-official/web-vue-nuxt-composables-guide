#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="022"
SKILL_SLUG="web-vue-nuxt-composables-guide"
REPO_URL="https://github.com/vbc-official/web-vue-nuxt-composables-guide.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Vue & Nuxt Versions" "Vue 3.3/3.4/3.5+ and Nuxt 3/4 version, plus Pinia or VueUse usage."
  printf '  - %s: %s\n' "Target Feature or Composable" "Component or `use*` composable requirements, API endpoints, and reactive dependencies."
  printf '  - %s: %s\n' "SSR & Hydration Rules" "Whether Nuxt SSR is enabled and which data/browser APIs must run server-side vs. client-only."
  printf '  - %s: %s\n' "Validation & State Needs" "Form validation, Pinia store slices, and cache invalidation rules."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Typed `<script setup lang='ts'>` components and reusable `use*` composables."
  printf '%s\n' "2. [ ] SSR-safe `useFetch`/`useAsyncData` and `useState`/Pinia integration."
  printf '%s\n' "3. [ ] Proper `AbortController` and `onUnmounted` cleanup."
  printf '%s\n' "4. [ ] Passing `vue-tsc --noEmit` and clean SSR hydration check."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
