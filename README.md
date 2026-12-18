# Vue 3 Composition API and Nuxt Reusable Composables (Vue 3 Composition API và Nuxt Composables Tái sử dụng)

> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-vue-nuxt-composables-guide` | **License:** MIT

- **EN:** Architects clean Vue 3 `<script setup>` components and Nuxt 3/4 SSR-safe composables using reactive refs, Pinia stores, `useFetch`/`useAsyncData`, and proper lifecycle cleanup.
- **VI:** **Vue 3 Composition API và Nuxt Composables Tái sử dụng** - Thiết kế component Vue 3 script setup gọn gàng và Nuxt 3/4 composables an toàn SSR bằng reactive refs, Pinia stores, useFetch/useAsyncData và dọn dẹp vòng đời chuẩn.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Vue 3 Composition API and Nuxt Reusable Composables** (**Vue 3 Composition API và Nuxt Composables Tái sử dụng**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Refactoring Vue 2 Options API or messy `mixins` into typed Vue 3 Composition API composables.
- Building SSR-safe data fetching and state composables in Nuxt 3/4 without cross-request state pollution.
- Optimizing Vue reactivity performance with `shallowRef`, `computed`, and `watchEffect` cleanup.
- Designing reusable `use*` composables accepting reactive inputs (`MaybeRefOrGetter`).

**Sample Prompts (EN / VI):**
- *"Use `web-vue-nuxt-composables-guide` to execute Vue 3 Composition API and Nuxt Reusable Composables for my current project."*
- *"Áp dụng skill `web-vue-nuxt-composables-guide` (Vue 3 Composition API và Nuxt Composables Tái sử dụng) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Vue 3 Composition API and Nuxt Reusable Composables."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Always use `<script setup lang='ts'>` with `defineProps<...>()` and `defineEmits<...>()` for concise, type-safe components.
- Never destructure a `reactive()` object directly without `toRefs()` or you lose reactivity; prefer `ref()` / `shallowRef()` as the default primitive.
- In Nuxt SSR, never store mutable request-scoped state in module-level singletons; use `useState()` or Pinia.
- Accept `MaybeRefOrGetter<T>` (`toValue()`) in reusable composables so callers can pass raw values, refs, or getters seamlessly.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Vue & Nuxt Versions** | Vue 3.3/3.4/3.5+ and Nuxt 3/4 version, plus Pinia or VueUse usage. |
| **Target Feature or Composable** | Component or `use*` composable requirements, API endpoints, and reactive dependencies. |
| **SSR & Hydration Rules** | Whether Nuxt SSR is enabled and which data/browser APIs must run server-side vs. client-only. |
| **Validation & State Needs** | Form validation, Pinia store slices, and cache invalidation rules. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Vue & Nuxt Versions": "<Vue 3.3/3.4/3.5+ and Nuxt 3/4 version, plus Pini>",
  "Target Feature or Composable": "<Component or `use*` composable requirements, API>",
  "SSR & Hydration Rules": "<Whether Nuxt SSR is enabled and which data/brows>",
  "Validation & State Needs": "<Form validation, Pinia store slices, and cache i>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Design Composable Contract with `MaybeRefOrGetter`
  - Define composable parameters using `MaybeRefOrGetter<T>` and unwrap with `toValue()` inside `computed` and `watch`.
  - Return a flat object of `readonly` refs and action functions so callers can destructure safely without losing reactivity.

### Step 2: Implement SSR-Safe Data Fetching in Nuxt
  - Use `useFetch` or `useAsyncData` with unique deterministic keys and `pick`/`transform` to minimize serialized hydration payload.
  - Use `useState(key, init)` or Pinia (never module-level `const state = ref(...)`) for shared SSR state.

### Step 3: Optimize Reactivity and Watchers
  - Use `shallowRef` for large immutable arrays/objects (tables, GeoJSON, charts) to avoid deep proxy overhead.
  - Register `onWatcherCleanup` (or `onCleanup` callback) and `onUnmounted` to abort in-flight fetches and remove listeners.

### Step 4: Enforce Clean Component Boundaries
  - Use `defineModel()` (Vue 3.4+) for two-way `v-model` bindings instead of manual `modelValue` + `update:modelValue` boilerplate.
  - Guard browser-only code (`window`, `localStorage`) inside `onMounted` or `import.meta.client` / `<ClientOnly>`.

### Step 5: Verify Typechecking and SSR Hydration
  - Run `vue-tsc --noEmit` (or `nuxi typecheck`) to verify template and script types.
  - Test SSR build to confirm zero hydration mismatches and zero cross-request state leaks.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Ref-First Rule: default to `ref()` / `shallowRef()` over `reactive()`, and always return plain objects of refs from composables.
- Nuxt Singleton Ban: module-level `ref()` outside `setup()` / `useState()` is forbidden in SSR apps due to cross-user data leaks.
- Watcher Cleanup Rule: any `watch`/`watchEffect` performing async requests must cancel stale requests via `AbortController` on cleanup.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Calling `useFetch` inside an event handler (`onClick`) instead of `$fetch` (causing Nuxt lifecycle warnings and missed deduplication).
- [!] Destructuring `const { count } = reactive({ count: 0 })` and wondering why the template stops updating.
- [!] Using `deep: true` watchers on large nested objects instead of watching specific getter paths `() => obj.id`.

### Verification Checklist
- [ ] Typed `<script setup lang='ts'>` components and reusable `use*` composables.
- [ ] SSR-safe `useFetch`/`useAsyncData` and `useState`/Pinia integration.
- [ ] Proper `AbortController` and `onUnmounted` cleanup.
- [ ] Passing `vue-tsc --noEmit` and clean SSR hydration check.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/web-vue-nuxt-composables-guide.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\web-vue-nuxt-composables-guide` (Windows) or `~/.gemini/config/plugins/web-vue-nuxt-composables-guide` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/web-vue-nuxt-composables-guide/` into `.agents/skills/web-vue-nuxt-composables-guide` or `.claude/skills/web-vue-nuxt-composables-guide`.

### Repository Layout / Cấu trúc tệp
```text
web-vue-nuxt-composables-guide/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/web-vue-nuxt-composables-guide/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
