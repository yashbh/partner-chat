# Firestore Security Rules - Complete

**Copy and paste these complete rules into Firebase Console → Firestore Database → Rules → Publish**

This file contains all security rules for the Partner Chat app including:

-   User authentication and profiles
-   Partner pairing
-   Messages and chat
-   Typing indicators and presence
-   Mood sharing
-   Invite codes (6-digit)
-   Bucket list (shared goals)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ============================================
    // Helper Functions
    // ============================================
    function isAuthenticated() {
      return request.auth != null;
    }

    function currentUserId() {
      return request.auth.uid;
    }

    // ============================================
    // Users Collection
    // ============================================
    // Users can read all profiles, update only their own
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create, update: if isAuthenticated() && currentUserId() == userId;
    }

    // ============================================
    // Partners Collection
    // ============================================
    // Users can only access their own partnerships
    match /partners/{partnerId} {
      allow read: if isAuthenticated() &&
        (resource.data.user1_id == currentUserId() ||
         resource.data.user2_id == currentUserId());

      allow create: if isAuthenticated() &&
        (request.resource.data.user1_id == currentUserId() ||
         request.resource.data.user2_id == currentUserId());

      allow update: if isAuthenticated() &&
        (resource.data.user1_id == currentUserId() ||
         resource.data.user2_id == currentUserId());
    }

    // ============================================
    // Messages Collection
    // ============================================
    // Users can only access messages from their partnerships
    match /messages/{messageId} {
      // Read: user must be part of partnership
      allow read: if isAuthenticated() && (
        resource.data.partner_id != null &&
        exists(/databases/$(database)/documents/partners/$(resource.data.partner_id)) &&
        (get(/databases/$(database)/documents/partners/$(resource.data.partner_id)).data.user1_id == currentUserId() ||
         get(/databases/$(database)/documents/partners/$(resource.data.partner_id)).data.user2_id == currentUserId())
      );

      // Create: user must be sender and part of partnership
      allow create: if isAuthenticated() &&
        request.resource.data.partner_id != null &&
        request.resource.data.sender_id == currentUserId() &&
        exists(/databases/$(database)/documents/partners/$(request.resource.data.partner_id)) &&
        (get(/databases/$(database)/documents/partners/$(request.resource.data.partner_id)).data.user1_id == currentUserId() ||
         get(/databases/$(database)/documents/partners/$(request.resource.data.partner_id)).data.user2_id == currentUserId());

      // Update: user must be part of partnership
      allow update: if isAuthenticated() &&
        resource.data.partner_id != null &&
        exists(/databases/$(database)/documents/partners/$(resource.data.partner_id)) &&
        (get(/databases/$(database)/documents/partners/$(resource.data.partner_id)).data.user1_id == currentUserId() ||
         get(/databases/$(database)/documents/partners/$(resource.data.partner_id)).data.user2_id == currentUserId());
    }

    // ============================================
    // Typing Indicators Collection
    // ============================================
    // All authenticated users can read/write typing indicators
    match /typing/{typingId} {
      allow read, write: if isAuthenticated();
    }

    // ============================================
    // Presence Tracking Collection
    // ============================================
    // Users can read all presence, write only their own
    match /presence/{userId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() && currentUserId() == userId;
    }

    // ============================================
    // Moods Collection
    // ============================================
    // Users can read all moods, write only their own
    match /moods/{moodId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() &&
        request.resource.data.user_id == currentUserId();
    }

    // ============================================
    // Invite Codes Collection
    // ============================================
    // 6-digit invite codes for partner pairing
    match /inviteCodes/{codeId} {
      // Anyone authenticated can read invite codes (to validate them)
      allow read: if isAuthenticated();

      // Users can create/update their own invite code
      allow create: if isAuthenticated() &&
        request.resource.data.userId == currentUserId();

      allow update: if isAuthenticated() &&
        resource.data.userId == currentUserId() &&
        request.resource.data.userId == currentUserId();

      // Allow delete for cleanup (users can delete their own codes)
      allow delete: if isAuthenticated() &&
        resource.data.userId == currentUserId();
    }

    // ============================================
    // Bucket Lists Collection
    // ============================================
    // Shared bucket list items for couples
    match /bucketLists/{bucketItemId} {
      // Read: user must be part of the partnership
      allow read: if isAuthenticated() &&
        resource.data.partnership_id != null &&
        exists(/databases/$(database)/documents/partners/$(resource.data.partnership_id)) &&
        (get(/databases/$(database)/documents/partners/$(resource.data.partnership_id)).data.user1_id == currentUserId() ||
         get(/databases/$(database)/documents/partners/$(resource.data.partnership_id)).data.user2_id == currentUserId());

      // Create: user must be part of the partnership
      allow create: if isAuthenticated() &&
        request.resource.data.partnership_id != null &&
        request.resource.data.createdBy == currentUserId() &&
        exists(/databases/$(database)/documents/partners/$(request.resource.data.partnership_id)) &&
        (get(/databases/$(database)/documents/partners/$(request.resource.data.partnership_id)).data.user1_id == currentUserId() ||
         get(/databases/$(database)/documents/partners/$(request.resource.data.partnership_id)).data.user2_id == currentUserId());

      // Update: user must be part of the partnership
      allow update: if isAuthenticated() &&
        resource.data.partnership_id != null &&
        exists(/databases/$(database)/documents/partners/$(resource.data.partnership_id)) &&
        (get(/databases/$(database)/documents/partners/$(resource.data.partnership_id)).data.user1_id == currentUserId() ||
         get(/databases/$(database)/documents/partners/$(resource.data.partnership_id)).data.user2_id == currentUserId());

      // Delete: only the creator can delete
      allow delete: if isAuthenticated() &&
        resource.data.createdBy == currentUserId();
    }
  }
}
```

## Collection Structures

### Users

```
users/{userId}
  - email: string
  - name: string
  - avatar_url: string?
  - created_at: string
  - updated_at: string
```

### Partners

```
partners/{partnerId}
  - user1_id: string
  - user2_id: string
  - status: string ("active")
  - created_at: string
```

### Messages

```
messages/{messageId}
  - sender_id: string
  - receiver_id: string
  - partner_id: string (partnership ID)
  - content: string
  - timestamp: number
  - status: string
  - type: string
  - isNudge: boolean?
```

### Typing

```
typing/{typingId}
  - typing: boolean
  - timestamp: string
```

### Presence

```
presence/{userId}
  - online: boolean
  - lastSeen: string
```

### Moods

```
moods/{moodId}
  - user_id: string
  - partner_id: string
  - mood: string
  - emoji: string
  - timestamp: string
```

### Invite Codes

```
inviteCodes/{codeId}
  - userId: string
  - createdAt: string
  - expiresAt: string?
```

### Bucket Lists

```
bucketLists/{itemId}
  - partnership_id: string
  - title: string
  - description: string?
  - completed: boolean
  - completedBy: string?
  - completedAt: string?
  - createdBy: string
  - createdAt: string
  - updatedAt: string
```

## Required Indexes

Firestore requires composite indexes for queries with multiple `where` clauses or `where` + `orderBy`.

**Most likely index you need right now:**

-   **Collection**: `bucketLists`
-   **Fields**: `partnership_id` (Ascending) + `createdAt` (Descending)

### Quick Index Creation

1. **Automatic (Easiest)**: When you see an index error, click the link in the error message - it will auto-create the index
2. **Manual**: Go to **Firestore Database** → **Indexes** → **Create Index**

### All Required Indexes

See `FIRESTORE_INDEXES.md` for the complete list of all required indexes, or create them as you encounter errors (Firebase will provide direct links).

**Common indexes needed:**

-   `partners`: `user1_id` + `status`
-   `partners`: `user2_id` + `status`
-   `partners`: `user1_id` + `user2_id`
-   `messages`: `partner_id` + `created_at` (both Ascending and Descending)
-   `bucketLists`: `partnership_id` + `createdAt` (Descending)

## How to Apply Rules

1. Go to **Firebase Console** → **Firestore Database** → **Rules**
2. Copy the entire rules block above (from `rules_version` to the closing braces)
3. Paste into the rules editor
4. Click **Publish**
5. Wait 10-20 seconds for rules to propagate

## Security Notes

-   All operations require authentication
-   Users can only access their own data or data from their partnerships
-   Partners can read/write messages in their shared chat
-   Only creators can delete bucket list items
-   Invite codes are validated but readable by all authenticated users
-   Moods are readable by all but writable only by the owner
