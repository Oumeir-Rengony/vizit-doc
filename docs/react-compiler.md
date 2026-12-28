# React Compiler: writing code it does not skip

A guide for any React codebase that uses the React Compiler.

The compiler memoizes components and hooks at build time. When it finds code it cannot handle, or code that breaks the Rules of React, it **skips that whole component or hook** and carries on with the rest. The build still passes and the app still works, but the skipped component gets no automatic memoization.

Every example here was run through `babel-plugin-react-compiler` 1.0.0:

- **❌ Skipped**: the compiler skips the component.
- **✅ Compiled**: the compiler optimizes it.
- **⚠️ Compiled, but wrong or slow**: the compiler does not notice the problem.

Newer versions support more syntax, so recheck the "Unsupported syntax" section after an upgrade.

## Quick rules

1. Keep `try` blocks small: ideally one `await` and plain calls.
2. Do not use `finally`. Put the cleanup after the `try/catch`.
3. Give every `try` a `catch`.
4. Do not `throw` inside a `try`. Throwing from a `catch` is fine.
5. Do not use `?:`, `&&`, `||`, `??`, `?.` or a loop directly inside a `try`.
6. Declare functions before the component's `return`.
7. Do not disable `react-hooks` lint rules. Fix the code.
8. In lists, put each item in its own component and give it only its own values (see "Rendering lists").
9. Do not add `memo`, `useMemo` or `useCallback` by default. Where they exist, keep their dependencies complete.
10. Fix every React lint error, and watch for the Rules of React that lint misses.

Rules 1 to 6 apply to code written inside a component or hook, including its event handlers and effects.

## What the compiler looks at

- It compiles function components and hooks only. Class components and regular functions are left alone.
- It recognises them by name: components start with a capital letter, hooks start with `use`.
- It reads one file at a time and does not use TypeScript types.
- It assumes nullable values are checked before use. Turn on `strictNullChecks` in TypeScript.
- One problem skips the whole component, not just the function that contains it. Other components in the same file are still compiled.
- It reports the problems that stop it first. Fixing one can reveal another, so check again after each fix.

## Unsupported syntax

This is valid JavaScript that breaks no React rule. The compiler does not support it yet.

| Pattern inside a component or hook | Reported by `react-hooks/todo`? |
|---|---|
| `try` with `finally` | Yes |
| `try` without `catch` | Yes |
| `throw` inside `try` | Yes |
| Function declared after `return` | Yes |
| Tagged template with `${}` or escapes, such as `String.raw` | Yes |
| `?:`, `&&`, `\|\|`, `??` or `?.` inside `try` | **No** |
| Loop inside `try` | **No** |

### `finally`

```tsx
// ❌ Skipped
async function handleDelete() {
  setIsDeleting(true);
  try {
    await deleteItem(itemId);
  } catch {
    showError("Unable to delete the item.");
  } finally {
    setIsDeleting(false);
  }
}

// ✅ Compiled
async function handleDelete() {
  setIsDeleting(true);
  try {
    await deleteItem(itemId);
  } catch {
    showError("Unable to delete the item.");
  }

  setIsDeleting(false);
}
```

**Take care with early returns.** `finally` also runs after a `return`; code after the `try/catch` does not. When you remove a `finally`, turn early returns into `if/else`:

```tsx
// ✅ Compiled: the cleanup runs on every path
async function handleSendCode() {
  try {
    const response = await sendCode(email);
    if (response.ok) {
      setCodeSent(true);
    } else {
      setError("Unable to send the code.");
    }
  } catch {
    setError("Unable to send the code.");
  }

  isSending.current = false;
}
```

If the function returns a value, store it and return it after the cleanup:

```tsx
// ✅ Compiled
async function handlePost() {
  let wasPosted = false;
  try {
    await createPost(body);
    wasPosted = true;
  } catch {
    showError("Unable to create the post.");
  }

  setIsPosting(false);
  return wasPosted;
}
```

Code after the `try/catch` also does not run if the `catch` itself throws. Keep the `catch` simple.

### `try` without `catch`

If the caller needs the error, clean up in the `catch` and rethrow.

```tsx
// ❌ Skipped
async function handleSubmit() {
  try {
    await onSubmit(note);
    setNote("");
  } finally {
    setIsSubmitting(false);
  }
}

// ✅ Compiled
async function handleSubmit() {
  try {
    await onSubmit(note);
  } catch (error) {
    setIsSubmitting(false);
    throw error;
  }

  setNote("");
  setIsSubmitting(false);
}
```

### `throw` inside `try`

Handle the failure directly instead of throwing to your own `catch`.

```tsx
// ❌ Skipped
async function loadUser() {
  try {
    const response = await fetch("/api/me");
    if (!response.ok) {
      throw new Error("Unable to load the user.");
    }
    setStatus("ready");
  } catch {
    setStatus("error");
  }
}

// ✅ Compiled
async function loadUser() {
  try {
    const response = await fetch("/api/me");
    if (response.ok) {
      setStatus("ready");
    } else {
      setStatus("error");
    }
  } catch {
    setStatus("error");
  }
}
```

### Conditional expressions inside `try`

This is easy to miss, because lint does not report it.

```tsx
// ❌ Skipped
async function handleReply() {
  try {
    await createReply({ body, parentId: thread?.id ?? null });
  } catch {
    showError("Unable to post the reply.");
  }
}

// ✅ Compiled: work the value out before the try
async function handleReply() {
  const parentId = thread?.id ?? null;

  try {
    await createReply({ body, parentId });
  } catch {
    showError("Unable to post the reply.");
  }
}
```

An optional callback counts too:

```tsx
// ❌ Skipped
async function handleSave() {
  try {
    await save();
    onSaved?.();
  } catch {
    showError("Unable to save.");
  }
}

// ✅ Compiled: a plain if is supported
async function handleSave() {
  try {
    await save();
    if (onSaved) {
      onSaved();
    }
  } catch {
    showError("Unable to save.");
  }
}
```

A plain `if` is fine, but not when its condition uses one of these operators:

```tsx
// ❌ Skipped
async function handleRefresh() {
  try {
    const result = await refresh();
    if (result.ok && isActive) {
      setData(result.data);
    }
  } catch {
    showError("Unable to refresh.");
  }
}
```

What is still allowed:

- **A conditional in the `catch`.** This compiles, unless the `catch` is itself inside another `try`. A small `getErrorMessage(error, fallback)` helper avoids the question and removes repetition.
- **A conditional in a callback inside the `try`**, such as `items.map((item) => item?.id)`. The rule covers code directly in the `try`, not nested functions.
- **An early `return`** in the `try`.

### Loops inside `try`

Lint does not report this one either. `for` and `while` loops both count, because the compiler treats the loop's condition like a conditional expression.

```tsx
// ❌ Skipped
async function handleSaveAll() {
  try {
    for (const item of items) {
      await saveItem(item);
    }
  } catch {
    showError("Unable to save the items.");
  }
}

// ✅ Compiled: put the try inside the loop
async function handleSaveAll() {
  for (const item of items) {
    try {
      await saveItem(item);
    } catch {
      showError("Unable to save the items.");
      return;
    }
  }
}
```

### When the logic cannot be simple

Move it to a function outside the component. The compiler does not process regular functions, so any syntax is allowed there. Return a result that the component can act on.

```tsx
// ✅ Compiled
async function fetchCurrentUser(signal) {
  try {
    const response = await fetch("/api/me", { signal });
    if (response.status === 401 || response.status === 403) {
      return { kind: "signedOut" };
    }
    if (!response.ok) {
      return { kind: "error" };
    }

    return { kind: "authenticated", user: await response.json() };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return { kind: "aborted" };
    }
    return { kind: "error" };
  }
}

export function UserStatus() {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      const result = await fetchCurrentUser(controller.signal);
      if (result.kind === "aborted") return;
      setStatus(result.kind);
    }

    void loadUser();
    return () => controller.abort();
  }, []);

  return <p>{status}</p>;
}
```

### Functions declared after `return`

```tsx
// ❌ Skipped
export function SearchPage({ onSearch }) {
  return <SearchBox onChange={handleSearch} />;

  function handleSearch(value) {
    onSearch(value);
  }
}

// ✅ Compiled
export function SearchPage({ onSearch }) {
  function handleSearch(value) {
    onSearch(value);
  }

  return <SearchBox onChange={handleSearch} />;
}
```

### Tagged templates

A tagged template is skipped if it has a `${}` value or an escape sequence. Build the value outside the component.

```tsx
// ❌ Skipped
export function Arrow() {
  return <i className={String.raw`rotate\_180`} />;
}

// ✅ Compiled
const ARROW_CLASS = String.raw`rotate\_180`;

export function Arrow() {
  return <i className={ARROW_CLASS} />;
}
```

Some tools read class names from the source text, such as Tailwind. Check the generated CSS after changing how a class is written.

## Rules of React that lint misses

Breaking a [Rule of React](https://react.dev/reference/rules) is a bug with or without the compiler. `eslint-plugin-react-hooks` reports most of them, such as changing props, using `ref.current` during render, or calling hooks conditionally. This guide does not repeat those, so **turn on the lint rules first**.

Lint did not report the five below in our tests (`eslint-plugin-react-hooks` 7.1.1).

### The compiler skips these

**Do not pass a hook around as a value.** Call it where it is needed.

```tsx
// ❌ Skipped
export function ChatInput() {
  return <SendButton useData={useChatData} />;
}

// ✅ Compiled
export function SendButton() {
  const data = useChatData();
  return <button>{data.label}</button>;
}
```

**Do not create hooks dynamically.** Write a separate hook.

```tsx
// ❌ Skipped
export function ChatInput() {
  const useDataWithLogging = withLogging(useChatData);
  const data = useDataWithLogging();
  return <p>{data.label}</p>;
}

// ✅ Compiled
export function ChatInput() {
  const data = useChatDataWithLogging();
  return <p>{data.label}</p>;
}
```

### The compiler does not notice these

They still compile, and memoization can keep the old value on screen for longer.

**Do not change a prop or state array in place.** `sort()`, `reverse()` and `splice()` are easy to miss. So is changing state in an event handler, such as `items.push(item)` followed by `setItems(items)`. Make a copy first.

```tsx
// ⚠️ Compiled, but wrong: sort() reorders the parent's array
export function NameList({ names }) {
  const sortedNames = names.sort();
  return <p>{sortedNames.join(", ")}</p>;
}

// ✅ Compiled
export function NameList({ names }) {
  const sortedNames = [...names].sort();
  return <p>{sortedNames.join(", ")}</p>;
}
```

Changing an array or object that was **created in the same render** is fine, such as pushing rows into a local array.

**Do not use `new Date()` during render.** Lint reports `Date.now()` and `Math.random()`, but not this.

```tsx
// ⚠️ Compiled, but wrong
export function OpenedAt() {
  const openedAt = new Date();
  return <p>{openedAt.toLocaleString()}</p>;
}

// ✅ Compiled: a state initializer runs once
export function OpenedAt() {
  const [openedAt] = useState(() => new Date());
  return <p>{openedAt.toLocaleString()}</p>;
}
```

To keep a value like the current time up to date, update the state from an effect.

**Do not call a component as a function.**

```tsx
// ⚠️ Compiled, but wrong
export function BlogPost() {
  return <main>{Article()}</main>;
}

// ✅ Compiled
export function BlogPost() {
  return <main><Article /></main>;
}
```

## Rendering lists

Write every list this way from the start, not only once it feels slow. The compiler does not do it for you: a list can compile without any warning and still rebuild every item on each interaction.

### A list is cached as one block

`items.map(...)` gets one cache entry for the whole list, not one per item. If any value used in the callback changes, every element in the list is created again, and React calls every item component again.

That is cheap if an item's props have not changed: the item is compiled too, so it returns its cached output straight away. It is expensive if they have, because every item then rebuilds its content.

### Give each item only its own values

Put each item in its own component, and pass it only what belongs to it. Unchanged items must get the same props as before. For objects, arrays and functions, that means the same reference, not just the same contents.

| Avoid | Prefer |
|---|---|
| Passing shared state to every item: `selectedId={selectedId}` | Passing only what the item needs: `isSelected={item.id === selectedId}` |
| Creating a function for each item: `onSelect={() => select(item.id)}` | Passing one shared function, and letting the item call it with its ID |
| Creating a default value inline: `tags={item.tags ?? []}` | Using a constant defined outside the component: `tags={item.tags ?? NO_TAGS}` |
| Creating an object inline: `item={{ ...item, isSelected }}` | Passing the original object and the extra value as separate props |

```tsx
// ⚠️ Compiled, but slow: selecting one item rebuilds every item
export function List({ items }) {
  const [selectedId, setSelectedId] = useState(null);

  return items.map((item) => (
    <Item
      key={item.id}
      item={item}
      selectedId={selectedId}
      onSelect={() => setSelectedId(item.id)}
    />
  ));
}

// ✅ Compiled, and only the items whose selection changed are rebuilt
function Item({ item, isSelected, onSelect }) {
  return (
    <button aria-pressed={isSelected} onClick={() => onSelect(item.id)}>
      {item.name}
    </button>
  );
}

export function List({ items }) {
  const [selectedId, setSelectedId] = useState(null);

  return items.map((item) => (
    <Item
      key={item.id}
      item={item}
      isSelected={item.id === selectedId}
      onSelect={setSelectedId}
    />
  ));
}
```

You do not need to wrap the item in `memo()`. It only saves the call to each unchanged item. When we measured it on a table of 50 items, the difference was too small to notice.

## Manual memoization

- **New code:** write it without `memo`, `useMemo` and `useCallback`. "Compiled but still slow" covers the one case where `useMemo` helps.
- **Existing code:** keep them unless you have checked what depends on them. Removing one can change when an effect runs.
- **Dependencies must match what the code uses.** Otherwise the compiler cannot preserve your memoization, and skips the component.
- **`useMemo` must return a value.** Do not use it to run side effects.

```tsx
// ❌ Skipped: currency is missing from the dependencies
export function Total({ rows, currency }) {
  const total = useMemo(() => formatTotal(rows, currency), [rows]);
  return <p>{total}</p>;
}

// ✅ Compiled
export function Total({ rows, currency }) {
  const total = formatTotal(rows, currency);
  return <p>{total}</p>;
}
```

The compiler memoizes an expensive call made inside a component, but it does not share the result between components. If many components make the same expensive call, measure it, then consider caching it outside React.

## Compiled but still slow

The compiler reuses a result only while its inputs stay the same. A compiled component can still redo expensive work if one input changes on every interaction. If a component is still slow and its lists already follow "Rendering lists", measure it, then check for the problem below.

### Unrelated values can share a cache block

The compiler cannot always tell that a method such as `.filter()` leaves an array unchanged. When one calculated value is used to calculate another, it may cache both together. A change that affects only the second value then recalculates the first one too.

If the first value is expensive, or is passed to many items, give it its own cache with `useMemo`:

```tsx
// ⚠️ Compiled, but slow: every change to the search text sorts the items again
export function SearchList({ items }) {
  const [query, setQuery] = useState("");
  const sortedItems = sortByName(items);
  const matchingItems = sortedItems.filter((item) => item.name.includes(query));

  return <Results items={matchingItems} query={query} onSearch={setQuery} />;
}

// ✅ Compiled, and the items are sorted again only when they change
export function SearchList({ items }) {
  const [query, setQuery] = useState("");
  // Without useMemo, the compiler caches this together with matchingItems.
  const sortedItems = useMemo(() => sortByName(items), [items]);
  const matchingItems = sortedItems.filter((item) => item.name.includes(query));

  return <Results items={matchingItems} query={query} onSearch={setQuery} />;
}
```

Add a comment to a `useMemo` like this, so nobody removes it as unnecessary.

## Lint comments and directives

Turning off `react-hooks/exhaustive-deps` or `react-hooks/rules-of-hooks` with a comment makes the compiler skip the component. A comment that disables the rule for the whole file affects every component in it. Lint did not report this in our tests, even with `react-hooks/rule-suppression` on, so search for these comments:

```sh
grep -rnE "eslint-disable.*react-hooks" src
```

```tsx
// ❌ Skipped
export function Tracker({ page }) {
  useEffect(() => {
    track(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <p>{page}</p>;
}

// ✅ Compiled
export function Tracker({ page }) {
  useEffect(() => {
    track(page);
  }, [page]);
  return <p>{page}</p>;
}
```

These two do not behave the same: the second runs again when `page` changes. Decide which behaviour you need before fixing the dependencies.

The `"use no memo"` directive skips a component on purpose. Use it only as a temporary workaround, with a comment that says why.

## Incompatible libraries

Some libraries return functions that cannot be memoized safely, so the compiler skips any component that uses them. One example is `useVirtualizer` from TanStack Virtual. Lint reports these with `react-hooks/incompatible-library`.

Keep the component that calls the library small, and put the expensive UI in child components. The children are still compiled.

## How to check what is skipped

1. **Run the real compiler.** Run `babel-plugin-react-compiler` over your source files with a `logger` and `panicThreshold: "none"`, and list every event that is not `CompileSuccess`. It is the only complete check here.
2. **Open React DevTools.** A compiled component has a **Memo ✨** badge. No badge means it was not compiled.
3. **Do not rely on lint alone.** The lint plugin contains its own copy of the compiler, which can be newer than the one in your build and accept syntax that your build still skips.
4. **Review `try` blocks by eye.** Read every `try` inside a component or hook, because lint misses problems there.

## Review checklist

- [ ] Every `try` inside a component or hook has a `catch` and no `finally`.
- [ ] No `throw`, loop, `?:`, `&&`, `||`, `??` or `?.` directly inside a `try`.
- [ ] After removing a `finally`, the cleanup still runs on every path.
- [ ] No functions declared after the component's `return`.
- [ ] Lint passes with the React rules on.
- [ ] No props or state changed in place, including with `sort()`, `reverse()` or `splice()`.
- [ ] No `new Date()` during render.
- [ ] No components called as functions, and no hooks passed as values.
- [ ] No `eslint-disable` comments for `react-hooks` rules.
- [ ] Existing `useMemo` and `useCallback` calls have complete dependencies.
- [ ] In lists, each item is its own component and gets only its own values and shared functions.
- [ ] The compiler check shows no new skipped components.

## Sources

- [React Compiler introduction (working group)](https://github.com/reactwg/react-compiler/discussions/5)
- [Rules of React](https://react.dev/reference/rules)
- [Components and Hooks must be pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure)
- [React calls Components and Hooks](https://react.dev/reference/rules/react-calls-components-and-hooks)
- [Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)
- [memo and React Compiler](https://react.dev/reference/react/memo#react-compiler-memo)


