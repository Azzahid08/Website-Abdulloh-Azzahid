# Firestore Security Specification (Phase 0)

## 1. Relationship Mapping & Data Invariants
- **Master Source of Truth for Ownership**: Verified Google Auth account `abdazzahid6@gmail.com` (`request.auth.token.email_verified == true`), optionally extended via `/admins/{uid}` documents writable only by the bootstrapped owner.
- **Invariant 1 (Singleton Public Profile)**: Only `/site_profile/main` is publicly readable via `get`. No public `list` is allowed. Only a verified admin may create or update `/site_profile/main`, and every write must pass `isValidProfile()` with `updatedAt == request.time`.
- **Invariant 2 (Draft Isolation)**: Unauthenticated visitors and non-admin users may ONLY `get` or `list` `/articles/{articleId}` documents where `resource.data.status == 'published'`. Draft articles are invisible to non-admins at the rule level (`allow list` enforces `resource.data.status == 'published' || isBootstrappedAdmin()` with zero `get()`/`exists()` calls).
- **Invariant 3 (PII Isolation on Contact Messages)**: `/contact_messages/{messageId}` holds sender email and message PII. Public visitors may ONLY `create` a strictly validated unread message (`isRead == false`, `createdAt == request.time`). Reading, listing, updating `isRead`, or deleting is restricted to verified admin only.
- **Invariant 4 (No Privilege Escalation)**: `/admins/{adminUid}` cannot be written or self-assigned by any non-owner user.
- **Invariant 5 (Immutability & Temporal Integrity)**: `authorUid` and `createdAt` on articles, and all sender fields + `createdAt` on contact messages, are immutable after creation; timestamps must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Denied)
1. **Unauthenticated Draft Read**: Unauthenticated `get` or `list` of `/articles/{id}` with `status: "draft"`.
2. **Public Contact Inbox Scrape (PII Leak)**: Unauthenticated or non-admin `get`/`list` of `/contact_messages`.
3. **Self-Assigned Admin Escalation**: Authenticated non-owner `create` on `/admins/{theirUid}` with `{ role: "admin" }`.
4. **Email Spoofing Attack**: Signed-in user claiming `email: "abdazzahid6@gmail.com"` with `email_verified: false` attempting admin write.
5. **Shadow Field Injection on Contact Create**: Visitor `create` on `/contact_messages/{id}` including an extra ghost key `{ isAdmin: true }`.
6. **Pre-Marked Read Contact Spoof**: Visitor `create` on `/contact_messages/{id}` with `{ isRead: true }`.
7. **Forged Timestamp Attack**: Visitor or admin `create` with a backdated client timestamp instead of `request.time`.
8. **ID Poisoning Attack**: Create/get using a 200-character or special-character document ID violating `^[a-zA-Z0-9_\-]+$`.
9. **Resource Exhaustion / Oversized Payload**: Contact message with 10,000-character `message` or profile with 20 `metrics` items.
10. **Immutable Field Tampering**: Admin updating an article while altering `createdAt` or `authorUid`, or updating a contact message's `senderEmail`/`message`.
11. **Non-Admin Profile Defacement**: Non-owner authenticated user attempting `update` on `/site_profile/main`.
12. **Author UID Spoofing on Article Create**: Admin creating an article with `authorUid` set to a different UID than `request.auth.uid`.
