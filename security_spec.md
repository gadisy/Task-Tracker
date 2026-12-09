# TaskPulse Firestore Security Specification

## 1. Data Invariants
1. **User Profile Isolation (`/users/{userId}`)**: A user profile document can only be read, created, or updated by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). PII (`email`, `displayName`) is never readable by any other authenticated or unauthenticated user.
2. **Task Ownership & Immutability (`/users/{userId}/tasks/{taskId}`)**: Every task belongs strictly to `userId` (`ownerId == request.auth.uid`). `id`, `ownerId`, and `createdAt` are immutable after creation.
3. **Meeting Notes & Bounded Action Items (`/users/{userId}/meetings/{meetingId}`)**: Every meeting note belongs strictly to `userId`. `actionItems` is strictly bounded (`size() <= 20`). `id`, `ownerId`, and `createdAt` are immutable after creation.
4. **Notification Settings (`/users/{userId}/settings/{settingId}`)**: Only the verified owner can read or write `/users/{userId}/settings/notifications`, with strict enum validation for `dailyEmailTime`, `taskReminderLead`, and `meetingReminderLead`.
5. **Temporal & Volumetric Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time`. Every string and ID field enforces strict `.size()` bounds and `^[a-zA-Z0-9_\-]+$` ID format.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Task Read**: Anonymous request reading `/users/userA/tasks/task_1`.
2. **Cross-Tenant Task Read**: Authenticated `userB` attempting `get` on `/users/userA/tasks/task_1`.
3. **Cross-Tenant Task List Scrape**: Authenticated `userB` attempting `list` on `/users/userA/tasks`.
4. **Unverified Email Write**: Authenticated user with `email_verified: false` creating `/users/userA/tasks/task_x`.
5. **Identity Spoofing on Create**: `userB` creating `/users/userB/tasks/task_x` with `ownerId: "userA"`.
6. **Shadow / Ghost Field Injection**: `userA` creating a task with an extra field `isAdmin: true`.
7. **ID Poisoning Attack**: `userA` writing to `/users/userA/tasks/invalid$id!with*spaces` or a 500-char ID.
8. **Denial-of-Wallet String Bloat**: `userA` creating a task with a 10KB `title` string (`maxLength: 300`).
9. **Client Timestamp Forgery**: `userA` creating a task with a client-forged `createdAt` timestamp instead of `request.time`.
10. **Immutable Field Mutation**: `userA` updating `ownerId` or `createdAt` on an existing task.
11. **Unbounded ActionItems Array Attack**: `userA` creating a meeting note with 25 items in `actionItems` (exceeds max 20) or non-map element at index 0.
12. **PII Leak Attempt**: `userB` reading `/users/userA` (containing `email`).
