import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
