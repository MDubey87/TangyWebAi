---
applyTo: "**/*.test.ts"
---

- Use Vitest and keep each test beside the unit it covers.
- Write one behavior per test and describe behavior in the test name.
- Mock the local data service in component tests; test storage behavior separately.
- Do not use snapshot tests.
- Assert rendered text or explicit values.
- Test filtering, search, form validation, no-results behavior, and data utilities.
