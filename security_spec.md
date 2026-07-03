# Firebase Security Specification (TDD)

## 1. Data Invariants
- A calculation log document can only exist under `users/{userId}/calculations/{calculationId}` where the `userId` in the path matches the authenticated user's `request.auth.uid`.
- The `userId` field in the payload must match `request.auth.uid`.
- Immutable fields: `userId`, `id`, `createdAt`, `date` cannot be changed after creation.
- Size and boundary validations:
  - `processName` must be a string <= 256 characters.
  - `materialType` must be a string <= 128 characters.
  - `unit` must be a string <= 20 characters.
  - Weights (`inputWeight`, `productWeight`, `wasteWeight`, `recoveredWeight`) must be non-negative numbers.
  - `yieldPercent`, `wastePercent`, `recoveryPercent` must be non-negative numbers <= 100.
  - `eFactor` must be a non-negative number.

---

## 2. The "Dirty Dozen" Payloads

Here are 12 malicious payloads designed to test our security rules and confirm they return `PERMISSION_DENIED`:

1. **Anonymous / Unauthenticated Creation**: Write to a path without login.
2. **Identity Spoofing (Create)**: Creating a log for `user_A` while signed in as `user_B`.
3. **Identity Spoofing (Read)**: Trying to read `user_A`'s log while signed in as `user_B`.
4. **Identity Spoofing (Update)**: Trying to update `user_A`'s log while signed in as `user_B`.
5. **Privilege Escalation**: Attempting to set an admin role or bypass auth checks in the calculation document.
6. **Path Traversal / Resource Poisoning ID**: Injecting an extremely long string or illegal characters (e.g. `../junk/path`) as the `{calculationId}`.
7. **Negative Input Weights**: Setting `inputWeight = -10`.
8. **Yield Percent out of Bounds**: Setting `yieldPercent = 150` (> 100%).
9. **Super-Sized Process Name**: Sending a 10MB string for `processName` (Denial of Wallet).
10. **Immutable Field Modification**: Attempting to change `userId` or `createdAt` on an update.
11. **Client-side Timestamp Tampering**: Sending a client timestamp for `createdAt` instead of `request.time`.
12. **Status/Sync Lock Bypass**: Attempting to rewrite the spreadsheet ID/URL after they've been locked, or writing invalid keys during partial updates.

---

## 3. Security Rules Draft (firestore.rules)
We will write the security rules in `firestore.rules` directly to address all invariants.
