# TaskFlow — React frontend

A small task manager built with React 18, TypeScript, Vite, Vitest, Testing Library, and Storybook. It covers component composition, a custom data hook, an interface-driven service layer, component tests, and a Storybook workflow for design handoff.

## Run

```bash
npm install
npm run dev
```

Other commands:

```bash
npm test          # Vitest in watch mode; use npm test -- --run for CI
npm run lint      # ESLint
npm run storybook # Storybook on port 6006
npm run build     # type-check, then production build
```

## Architecture

```text
src/
  types/task.ts        Task model and status union
  services/taskApi.ts  TaskApi interface + LocalTaskApi and HttpTaskApi
  hooks/useTasks.ts    loading/error state and mutation handlers
  components/          small, presentational components + stories
  __tests__/           component and hook tests
```

`App` gets its data through `useTasks`, which accepts any `TaskApi`. No component knows where tasks are stored. `LocalTaskApi` is the default, so the app runs without a backend; it persists to `localStorage` and falls back to memory.

To use a backend instead, change the binding in `src/services/index.ts`:

```ts
export const taskApi: TaskApi = new HttpTaskApi('https://api.example.com')
```

`HttpTaskApi` calls `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id/status`, and `DELETE /tasks/:id`.

## SOLID principles

- **S** — components own one rendering concern; `useTasks` owns data state; each API implementation owns one storage mechanism.
- **O** — a new storage backend is added as a new `TaskApi` implementation without changing the hook or components.
- **L** — `LocalTaskApi` and `HttpTaskApi` are interchangeable behind `TaskApi`.
- **I** — `TaskApi` exposes only the four operations the UI needs.
- **D** — high-level code depends on the `TaskApi` abstraction; the concrete implementation is chosen once at the composition root.

## Figma to Storybook to component

Props and visual states are agreed in Figma, encoded as stories next to each component, and reviewed in Storybook before the component is wired into the app. Tests assert the behavior the stories demonstrate, so design variants and test cases stay aligned.

## Docker

```bash
docker build -t taskflow-react .
docker run -p 8080:80 taskflow-react
```
