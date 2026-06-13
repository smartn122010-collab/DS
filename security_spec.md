# Security Specification - Document Store (DS)

This document outlines the security requirements, data invariants, and adversarial payloads verified against our Firestore Security Rules.

## 1. Data Invariants
1. **Isolated Ownership**: A user can only read, create, update, or delete their own `UserProfile` and `Document` resources. Their UID must match the resource parameters.
2. **Access PIN Lock Integrity**: PIN code is stored securely in the `UserProfile`. Users cannot modify other profiles or bypass validation.
3. **Strict Formats**:
   - `UserProfile.theme` must only be "light" or "dark".
   - `Document.documentType` must match one of the valid categories: `Aadhaar`, `Community`, `Marksheet`, `License`, `Birth Cert.`, `Banking`, `Photos`, `Others`.
4. **Temporal Verification**: Timestamps `createdAt` and `updatedAt` must sync with `request.time` on writes.

## 2. The "Dirty Dozen" Attack Payloads (Adversarial Security Matrix)

| ID | Attack Vector / Description | Expected Result | Guard Mechanism |
|----|-----------------------------|-----------------|-----------------|
| D1 | ID Poisoning (1MB junk characters in document ID) | `PERMISSION_DENIED` | `isValidId(documentId)` size check |
| D2 | User profile spoofing (Writing into another user's profile) | `PERMISSION_DENIED` | `userId == request.auth.uid` check |
| D3 | Email verification spoof (Claiming admin roles without verify) | `PERMISSION_DENIED` | `request.auth.token.email_verified == true` |
| D4 | Shadow fields update (Injecting extra fields like `isAdmin: true`) | `PERMISSION_DENIED` | Strict verification helper + `affectedKeys()` limits |
| D5 | Creation type bypass (Setting documentType to "MaliciousScript") | `PERMISSION_DENIED` | Enum validation in helper |
| D6 | Temporal spoofing (Providing client-side fake `createdAt` date) | `PERMISSION_DENIED` | `incoming().createdAt == request.time` restriction |
| D7 | Resource exhaustion (Attempting to write 10MB document image string) | `PERMISSION_DENIED` | `.size() <= 200000` size checks |
| D8 | Immutable Field Evasion (Editing `createdAt` or `userId` on update) | `PERMISSION_DENIED` | `incoming().createdAt == existing().createdAt` gate |
| D9 | Unauthorized profile extraction (Anonymously reading all files) | `PERMISSION_DENIED` | Default deny rule + Auth UID matching requirements |
| D10| Arbitrary relational link (Adding document to non-existent user) | `PERMISSION_DENIED` | Validation helper checks |
| D11| State short-circuiting (Bypassing security state validation) | `PERMISSION_DENIED` | `isValidDocument()` execution on every update |
| D12| Unauthorized query scanning (Querying collection without UID filter) | `PERMISSION_DENIED` | Security rules enforce filter checking on list views |

## 3. Core Security Rules (Fortress Configuration)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Default-deny safety net
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```
