# Spec template

Template for `.specs/<slug>/spec.md`, or the project's own spec format. Load
only when drafting or reviewing a spec.

```markdown
# Spec: <feature>

> **Status:** Draft | Approved
> **Approved by:** <name> | **Date:** <YYYY-MM-DD>
> **Story:** S-<n>: <title> | **Slug:** <slug>

## 1. Context
<What exists today, the problem, who is affected, the C-<n> rules that apply.>

## 2. Scope
<Three to seven bullets. Each maps to at least one R-<n>.>

## 3. Non-scope
- **NG-1:** <from the story, verbatim>

## 4. Interface contracts
### <Interface>
- **Change:** new | compatible extension | breaking (consumers: <list>)
- **Request:** <fields with types>
- **Response:** <fields with types>
- **Errors:** <code and shape per failure>
- **Authorization:** <who may call it>
- **Example:** <one concrete request and response>

## 5. Data contracts
<Stores, fields with types, constraints, indexes, states and transitions,
migration up and down, data classification.>

## 6. Behaviour
- **R-1** (from AC-1): <one verifiable behavior>

## 7. Error and edge cases
- **R-4** (derived): <failure mode and required behavior>

## 8. Security and privacy
- **Trust boundaries:** <where untrusted input enters and how it is validated>
- **Access:** <authentication, authorization, least privilege>
- **Data:** <sensitive fields, storage, retention, what must never be logged>
- **Abuse cases:** <misuse and the R-<n> that prevents each>

## 9. Test criteria
### Unit (TC-U)
- **TC-U1** (proves R-1): <setup, action, expected result>
### Integration (TC-I)
- **TC-I1** (proves R-2): <components, expected result>
### End to end (TC-E)
- **TC-E1** (proves R-1, R-3): <user flow, what is observed>

## 10. Observability
- **Logs:** <event, level, fields>
- **Metrics:** <name, type, labels>
- **Alerts:** <condition, severity, who is paged>

## 11. Rollback plan
- **Mechanism:** <flag / migration down / deploy revert>
- **Trigger:** <alert or metric>
- **Data consequences:** <what happens to data the new version wrote>
- **Steps:** <numbered, executable>

## 12. Open questions
- <question> | owner: <name> | recommended: <default>
```
