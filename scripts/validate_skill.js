#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
