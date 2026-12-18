---
name: web-vue-nuxt-composables-guide
description: >-
  Use when: Refactoring Vue 2 Options API or messy `mixins` into typed Vue 3 Composition API composables. Architects clean Vue 3 `<script setup>` components and Nuxt 3/4 SSR-safe composables using reactive refs, Pinia stores, `useFetch`/`useAsyncData`, and proper lifecycle cleanup. Produces: Typed `<script setup lang='ts'>` components and reusable `use*` composables. | Kích hoạt khi cần: Vue 3 Composition API và Nuxt Composables Tái sử dụng - Thiết kế component Vue 3 script setup gọn gàng và Nuxt 3/4 composables an toàn SSR bằng reactive refs, Pinia stores, useFetch/useAsyncData và dọn dẹp vòng đời chuẩn..
---

# Vue 3 Composition API and Nuxt Reusable Composables (Vue 3 Composition API và Nuxt Composables Tái sử dụng)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-vue-nuxt-composables-guide`
> **VI Summary:** Thiết kế component Vue 3 script setup gọn gàng và Nuxt 3/4 composables an toàn SSR bằng reactive refs, Pinia stores, useFetch/useAsyncData và dọn dẹp vòng đời chuẩn.

## 1. When to Use / Khi nào kích hoạt
- Refactoring Vue 2 Options API or messy `mixins` into typed Vue 3 Composition API composables.
- Building SSR-safe data fetching and state composables in Nuxt 3/4 without cross-request state pollution.
- Optimizing Vue reactivity performance with `shallowRef`, `computed`, and `watchEffect` cleanup.
- Designing reusable `use*` composables accepting reactive inputs (`MaybeRefOrGetter`).

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Always use `<script setup lang='ts'>` with `defineProps<...>()` and `defineEmits<...>()` for concise, type-safe components.
- Never destructure a `reactive()` object directly without `toRefs()` or you lose reactivity; prefer `ref()` / `shallowRef()` as the default primitive.
- In Nuxt SSR, never store mutable request-scoped state in module-level singletons; use `useState()` or Pinia.
- Accept `MaybeRefOrGetter<T>` (`toValue()`) in reusable composables so callers can pass raw values, refs, or getters seamlessly.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Vue & Nuxt Versions** | Vue 3.3/3.4/3.5+ and Nuxt 3/4 version, plus Pinia or VueUse usage. |
| **Target Feature or Composable** | Component or `use*` composable requirements, API endpoints, and reactive dependencies. |
| **SSR & Hydration Rules** | Whether Nuxt SSR is enabled and which data/browser APIs must run server-side vs. client-only. |
| **Validation & State Needs** | Form validation, Pinia store slices, and cache invalidation rules. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Ref-First Rule: default to `ref()` / `shallowRef()` over `reactive()`, and always return plain objects of refs from composables.
- Nuxt Singleton Ban: module-level `ref()` outside `setup()` / `useState()` is forbidden in SSR apps due to cross-user data leaks.
- Watcher Cleanup Rule: any `watch`/`watchEffect` performing async requests must cancel stale requests via `AbortController` on cleanup.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Calling `useFetch` inside an event handler (`onClick`) instead of `$fetch` (causing Nuxt lifecycle warnings and missed deduplication).
- [!] Destructuring `const { count } = reactive({ count: 0 })` and wondering why the template stops updating.
- [!] Using `deep: true` watchers on large nested objects instead of watching specific getter paths `() => obj.id`.

### Verification Checklist
- [ ] Typed `<script setup lang='ts'>` components and reusable `use*` composables.
- [ ] SSR-safe `useFetch`/`useAsyncData` and `useState`/Pinia integration.
- [ ] Proper `AbortController` and `onUnmounted` cleanup.
- [ ] Passing `vue-tsc --noEmit` and clean SSR hydration check.
