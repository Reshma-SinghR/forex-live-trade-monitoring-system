# Firestore Security Specification

## Data Invariants
1. A backup cannot exist without a `trades` and `favorites` array.
2. `updated_at` must be a valid ISO string and match the server time on create/update.
3. Users can only read and write their own backups (if we were using Auth, but for now we have a shared path).
   * Correction: We should use Auth to isolate users. The current code uses `backups/user_data`. This is shared.
   * Strategy: Move to `backups/{userId}` and `diagnostics/{testId}` where `testId` is unique.

## The Dirty Dozen Payloads
1. **The Ghost Field**: Trying to add `isAdmin: true` to a backup.
2. **The Type Poison**: Sending `trades: "not-an-array"`.
3. **The Size Attack**: Sending a 2MB note in a trade.
4. **The Identity Spoof**: Trying to write to `backups/another_user`.
5. **The Time Cheat**: Sending a `updated_at` from 2010.
6. **The Negative PnL Type**: Sending `pnl: "rich"` (string instead of number).
7. **The Status Jump**: (Not applicable here as it's a flat backup).
8. **The Orphaned Record**: (Not applicable).
9. **The ID Poisoning**: Using `/backups/../../../etc/passwd` (if ID validation is missing).
10. **The Empty Backup**: Sending `{}` (missing required fields).
11. **The Array Overflow**: Sending 10,000 favorites to bloat the document.
12. **The Unverified Write**: Writing as an unverified user.

## Test Runner
(I will create `firestore.rules.test.ts` next)
