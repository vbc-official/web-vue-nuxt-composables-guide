#!/usr/bin/env python3
"""Python runner and input validator for web-vue-nuxt-composables-guide."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "022",
  "slug": "web-vue-nuxt-composables-guide",
  "title": "Vue 3 Composition API and Nuxt Reusable Composables",
  "description": "Architects clean Vue 3 `<script setup>` components and Nuxt 3/4 SSR-safe composables using reactive refs, Pinia stores, `useFetch`/`useAsyncData`, and proper lifecycle cleanup.",
  "category": "Frontend & Web Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Vue & Nuxt Versions",
      "detail": "Vue 3.3/3.4/3.5+ and Nuxt 3/4 version, plus Pinia or VueUse usage."
    },
    {
      "field": "Target Feature or Composable",
      "detail": "Component or `use*` composable requirements, API endpoints, and reactive dependencies."
    },
    {
      "field": "SSR & Hydration Rules",
      "detail": "Whether Nuxt SSR is enabled and which data/browser APIs must run server-side vs. client-only."
    },
    {
      "field": "Validation & State Needs",
      "detail": "Form validation, Pinia store slices, and cache invalidation rules."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Design Composable Contract with `MaybeRefOrGetter`",
      "actions": [
        "Define composable parameters using `MaybeRefOrGetter<T>` and unwrap with `toValue()` inside `computed` and `watch`.",
        "Return a flat object of `readonly` refs and action functions so callers can destructure safely without losing reactivity."
      ]
    },
    {
      "stepTitle": "Implement SSR-Safe Data Fetching in Nuxt",
      "actions": [
        "Use `useFetch` or `useAsyncData` with unique deterministic keys and `pick`/`transform` to minimize serialized hydration payload.",
        "Use `useState(key, init)` or Pinia (never module-level `const state = ref(...)`) for shared SSR state."
      ]
    },
    {
      "stepTitle": "Optimize Reactivity and Watchers",
      "actions": [
        "Use `shallowRef` for large immutable arrays/objects (tables, GeoJSON, charts) to avoid deep proxy overhead.",
        "Register `onWatcherCleanup` (or `onCleanup` callback) and `onUnmounted` to abort in-flight fetches and remove listeners."
      ]
    },
    {
      "stepTitle": "Enforce Clean Component Boundaries",
      "actions": [
        "Use `defineModel()` (Vue 3.4+) for two-way `v-model` bindings instead of manual `modelValue` + `update:modelValue` boilerplate.",
        "Guard browser-only code (`window`, `localStorage`) inside `onMounted` or `import.meta.client` / `<ClientOnly>`."
      ]
    },
    {
      "stepTitle": "Verify Typechecking and SSR Hydration",
      "actions": [
        "Run `vue-tsc --noEmit` (or `nuxi typecheck`) to verify template and script types.",
        "Test SSR build to confirm zero hydration mismatches and zero cross-request state leaks."
      ]
    }
  ],
  "rules": [
    "Ref-First Rule: default to `ref()` / `shallowRef()` over `reactive()`, and always return plain objects of refs from composables.",
    "Nuxt Singleton Ban: module-level `ref()` outside `setup()` / `useState()` is forbidden in SSR apps due to cross-user data leaks.",
    "Watcher Cleanup Rule: any `watch`/`watchEffect` performing async requests must cancel stale requests via `AbortController` on cleanup."
  ],
  "pitfalls": [
    "Calling `useFetch` inside an event handler (`onClick`) instead of `$fetch` (causing Nuxt lifecycle warnings and missed deduplication).",
    "Destructuring `const { count } = reactive({ count: 0 })` and wondering why the template stops updating.",
    "Using `deep: true` watchers on large nested objects instead of watching specific getter paths `() => obj.id`."
  ],
  "checklist": [
    "Typed `<script setup lang='ts'>` components and reusable `use*` composables.",
    "SSR-safe `useFetch`/`useAsyncData` and `useState`/Pinia integration.",
    "Proper `AbortController` and `onUnmounted` cleanup.",
    "Passing `vue-tsc --noEmit` and clean SSR hydration check."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
