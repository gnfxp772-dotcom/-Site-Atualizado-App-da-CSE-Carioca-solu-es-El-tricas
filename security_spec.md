# Security Specification & Red-Team Audit — Carioca Soluções Elétricas

## 1. Data Invariants
1. **PII Isolation (`/users/{userId}`)**: CPF, WhatsApp, phone, email, and street address are readable/writable only by the owning user (`request.auth.uid == userId`) or the verified admin (`isAdmin()`). Clients cannot self-assign `role: 'admin'`.
2. **Appointment Ownership & Status Transitions (`/appointments/{appointmentId}`)**: Clients can only create appointments for themselves (`clientId == request.auth.uid`) with initial `status == 'Pendente'`. Only the admin can transition appointments to `Confirmado`, `Em andamento`, `Concluído`, or `Recusado`, and set `price`. Clients can only cancel their own non-terminal appointments. Terminal statuses (`Concluído`, `Recusado`, `Cancelado`) are locked from non-admin modification.
3. **Quote Ownership & Pricing Integrity (`/quotes/{quoteId}`)**: Clients can only create quotes for themselves with `status == 'Pendente'` and cannot set `estimatedValue` or `adminNotes`. Only the admin can estimate or refuse quotes.
4. **Notification Scoping (`/notifications/{notificationId}`)**: Users can only read/list notifications where `resource.data.userId == request.auth.uid`, and can only toggle `read: true`.
5. **Public vs Admin Content (`/gallery`, `/reviews`, `/settings`, `/financials`)**:
   - `/gallery` and `/settings`: Publicly readable; writable only by `isAdmin()`.
   - `/reviews`: Only `approved == true` reviews are publicly readable; clients can submit unapproved reviews (`approved == false`, `rating` 1..5); only `isAdmin()` can approve/moderate.
   - `/financials`: Strictly accessible (`read`, `write`) to `isAdmin()` only.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `get`/`list` on `/users/u1` -> Denied (no blanket read).
2. Client `u1` reading `/users/u2` -> Denied (PII isolation).
3. Client `u1` creating `/users/u1` with `role: "admin"` -> Denied (privilege escalation).
4. Client `u1` updating `/users/u1` adding ghost field `isVerified: true` -> Denied (`hasOnly` check).
5. Admin email in unverified token (`email_verified: false`) accessing `/financials` -> Denied (email verification check).
6. Client `u1` creating `/appointments/a1` with `clientId: "u2"` -> Denied (identity spoofing).
7. Client `u1` creating `/appointments/a1` with `status: "Confirmado"` -> Denied (state shortcutting).
8. Client `u1` updating `/appointments/a1` when `status == "Concluído"` -> Denied (terminal state locking).
9. Client `u1` updating `/quotes/q1` with `estimatedValue: 1.0` -> Denied (restricted admin field).
10. Client `u1` creating `/appointments/invalid$id!` -> Denied (`isValidId` path poisoning guard).
11. Client `u1` listing `/appointments` without `where('clientId', '==', uid)` -> Denied (secure list query check).
12. Client `u1` creating `/reviews/r1` with `approved: true` -> Denied (moderation bypass).
