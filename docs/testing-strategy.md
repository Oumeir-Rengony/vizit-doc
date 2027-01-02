# Testing strategy

This describes how we test a web frontend: which kind of test to write, how to write it, and what must pass before a change is done.

Sections 1 to 6 apply to any project. Section 7 holds the details of this project.

The tool names assume a React and TypeScript project. If yours uses something else, replace the tools and keep the rules.

## 1. Test each behavior at the narrowest useful level

| Level | What it covers | Typical tools |
| --- | --- | --- |
| Unit | Logic with no UI: permission decisions, validation, data mapping, date and state calculations | Vitest |
| Component | One real component: controls, dependent fields, dialogs, pending, error and empty states | Vitest, React Testing Library, user-event, jest-dom |
| Integration | A whole feature wired together: screen, hooks, auth, API adapters, the requests sent and the resulting visible state | Vitest with jsdom, MSW |
| End-to-end | What only a real browser and backend can prove: navigation, focus and keyboard behavior, real sign-in, saved data, file downloads | Playwright |

To choose a level, start at the top of this list and stop at the first yes:

1. Can it be tested as a plain function? Write a unit test.
2. Does it involve only one component and its props? Write a component test.
3. Does it depend on several parts of the frontend working together? Write an integration test.
4. Does it need a real browser or a real backend? Write an end-to-end test.

If a scenario mixes levels, split it. For example, test every role and permission combination in unit tests, then use a few browser tests to confirm that access control is connected.

More tests do not mean more protection. Before adding a test, name the failure it would catch that no existing test catches.

## 2. Know what each level cannot prove

- Mocked API responses do not prove that the backend saves data or enforces permissions. Keep a few end-to-end tests against the real system for that.
- jsdom does not do layout or real navigation, and its focus and native control behavior differs from a browser's. Test those in a browser.
- A frontend permission check does not secure the data. Authorization must also be tested on the backend.

## 3. Writing component and integration tests

**Use the real code.** Do not mock the hooks or adapters whose wiring the test claims to cover. Mock only at the edges of the frontend, such as the network and the framework's router.

**Test what the user sees.** Find elements by role, label or text, and interact with them as a user would. Avoid asserting internal state or CSS class names.

**Check both directions of an API call.** Assert the request that was sent, including IDs, versions and payload fields, as well as the feedback shown afterwards.

**Use realistic responses.** Mock data should have the same shape as the real API, including its error responses.

**Fail on unexpected requests.** Configure the mock server to treat any unhandled request as an error.

**Keep expected results independent.** Write expected permissions or calculations out in the test. If they are imported from production code, the test repeats its mistakes.

**Cover the unhappy paths.** For each feature, consider loading, empty, validation error, server error, permission denied and repeated submission.

## 4. Keeping tests isolated and reliable

- Give each test a fresh data cache and fresh providers.
- After each test, reset mock handlers, browser storage, timers and globals.
- Turn off automatic retries and background refetching by default. When retry behavior matters, trigger it and assert it explicitly.
- Do not use fixed sleeps. Wait for a visible result, or use a promise the test controls to hold a request in its pending state.
- Tests must pass in any order and when run alone.
- Treat a flaky test as a bug. Find the cause instead of adding retries.

Use the DOM environment only for tests that need it, so unit tests stay fast.

## 5. End-to-end tests

Cover the journeys that would hurt most if they broke. For most applications these are:

- signing in, signing out and returning after a session expires
- access for an unauthenticated user and for a user without permission
- creating, updating, submitting and deleting the main record type
- each main page loading, confirmed by content specific to that page
- file uploads and downloads
- keyboard behavior in complex controls

Run them against a disposable environment with seeded data, never against production or shared data. Give each record a unique label so that tests do not collide.

Use the API to create data a test needs but is not testing. Create it through the UI only when that journey is the subject of the test.

Reusing a saved sign-in session is fine for most tests. Keep at least one test that goes through the real sign-in, using a separate account.

## 6. When a change is validated

A change is ready when:

- type checking, linting and the production build pass
- all unit, component and integration tests pass
- the relevant end-to-end journeys pass, with a production build checked before release
- new behavior has a test, and a bug fix has a test that fails without the fix
- coverage of the affected files has not dropped

Use coverage to find untested code, not as a goal. Compare line, branch and function coverage over the same set of files, because changing the set changes the percentage. Covered code can still lack a useful assertion.

When reporting test speed, state the worker count, the environment, and whether caches and servers were already warm. Include setup time.

## 7. Project details

**Scope:** the whole app. Only sign-in uses a server and a database. The diary still lives in the memory of the browser tab, and reloading starts again from the demo data. Vitest replaces the sign-in service with `vi.mock`, so MSW is not installed.

**Test locations**

| Level | Location |
| --- | --- |
| Unit | `test/unit/` |
| Component | `test/components/` |
| Integration | `test/integration/` |
| End-to-end | `playwright/` |
| Shared helpers | `test/support/` |

**Commands**

| Purpose | Command |
| --- | --- |
| All tests except end-to-end | `npm test` |
| Unit tests | `npm run test:unit` |
| Component tests | `npm run test:components` |
| Integration tests | `npm run test:integration` |
| Coverage | `npm run test:coverage` |
| End-to-end | `npm run test:e2e` |
| Type check | `npm run typecheck` |
| Lint | `npm run lint` |
| Build | `npm run build` |

Before the first end-to-end run, install the browser with `npx playwright install chromium`. The tests also need the settings in `.env.local`, described in `README.md`.

**Writing a test here**

- Start from `startDiary()` in `test/support/test-diary.ts`. It replaces the whole diary, so nothing is left from the test before.
- Set the date with `setNow()`. Most rules depend on the current time.
- Component and integration tests use the router in `test/support/fake-router.tsx`, because the one of Next.js needs a running app.

**Critical end-to-end journeys**

Only sign-in and the basic flow are covered until the diary is in the database:

- Each main page opens from the menu. This needs the real router and the production build.
- A booking is made, the patient arrives, and the visit is written up and finished. This needs real focus, popovers and navigation between pages.
- A patient is added and found again in the list.
- A doctor signs in and out. A wrong password is refused, a signed-out visitor is sent to the login page, and an account without a doctor sees no diary.

**End-to-end environment:** Playwright builds the site and serves it on port 3100, with the Neon database of `.env.local`. `playwright/sign-in.setup.ts` signs in once as a made-up doctor, and the other tests reuse that session. Never use a real account or a database with real patients. The browser clock is set to a fixed date, so the demo diary is the same on every run. Each test has its own tab, so there is nothing to reset.

**CI:** none yet. Run every check by hand.

**Known gaps:**

- Saved data, sign-in and permissions: they do not exist yet. Add end-to-end tests for them together with the database.
- Picking a day in the calendar popup, and the arrow keys that change the week.
- The forms for contact details, the profile, blocked time that already exists, and a consultation without a booking. Their rules have unit tests, but the forms do not.
- Phones in a real browser. Only the one-day calendar is tested, in jsdom.
