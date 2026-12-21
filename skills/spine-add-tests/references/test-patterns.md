# Test patterns

Choose the lowest level that observes the requested behavior. Reuse the target
project's existing runner and helpers; these are selection rules, not commands
to install or run.

| Level | Use when | Example case | Avoid |
|---|---|---|---|
| Unit | A pure function, validation rule, or isolated component has observable inputs and outputs. | Invalid quantity is rejected; empty input returns the documented result. | Testing implementation details or duplicating the code under test. |
| Integration | Two or more real components must work together, such as a route, service, and repository. | A request persists valid data and returns the documented error for invalid data. | Replacing the component under test with a mock. |
| End to end | A complete user or system flow must be observed across application boundaries. | A user submits a form and the resulting record is visible through the public flow. | Slow, brittle tests that duplicate lower-level coverage. |
| Playwright | The project already uses Playwright and the behavior requires a real browser. | A user can complete a browser flow and sees the expected result. | Adding Playwright or installing browsers without approval. |
| BDD | The project already has a BDD/Gherkin runner, or behavior-driven scenarios fit its current runner. | Given a valid account, when login succeeds, then the expected session is visible. | Adding Cucumber or another Gherkin dependency without approval. |

## Case selection

For each requested behavior, include the happy path and the cases that can
change its observable result:

- invalid, missing, zero, negative, fractional, or non-numeric input where relevant;
- empty collections, missing records, and boundary values;
- timeout, duplicate, partial failure, and denied access where relevant;
- state isolation and cleanup so tests do not depend on order or shared data.

Use concrete values and assert observable behavior. Do not add a case merely to
increase count or coverage. If the requested behavior is ambiguous, stop and ask
for the expected result before writing the test.

## Existing setup

Inspect the manifest, lockfile, test configuration, CI workflow, and nearby
tests. Record the exact focused and regression commands. If Playwright or a
BDD runner is absent, use the current runner for behavior-driven tests and
report that no browser or Gherkin setup was added.
