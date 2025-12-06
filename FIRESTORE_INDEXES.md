# Firestore Composite Indexes Required

Firestore requires composite indexes when you query with multiple `where` clauses or combine `where` with `orderBy` on different fields.

## How to Create Indexes

### Option 1: Automatic (Recommended)
When you run a query that needs an index, Firebase will show an error with a link. Click that link to automatically create the index.

### Option 2: Manual
1. Go to **Firebase Console** → **Firestore Database** → **Indexes** tab
2. Click **Create Index**
3. Fill in the collection and fields as specified below
4. Click **Create**

## Required Indexes

### 1. Partners Collection

#### Index A: Check partner by user1_id and status
- **Collection ID**: `partners`
- **Fields to index**:
  - `user1_id` (Ascending)
  - `status` (Ascending)
- **Query scope**: Collection

#### Index B: Check partner by user2_id and status
- **Collection ID**: `partners`
- **Fields to index**:
  - `user2_id` (Ascending)
  - `status` (Ascending)
- **Query scope**: Collection

#### Index C: Check existing partnership
- **Collection ID**: `partners`
- **Fields to index**:
  - `user1_id` (Ascending)
  - `user2_id` (Ascending)
- **Query scope**: Collection

### 2. Messages Collection

#### Index D: Load messages by partner_id ordered by created_at (Ascending)
- **Collection ID**: `messages`
- **Fields to index**:
  - `partner_id` (Ascending)
  - `created_at` (Ascending)
- **Query scope**: Collection

#### Index E: Load messages by partner_id ordered by created_at (Descending)
- **Collection ID**: `messages`
- **Fields to index**:
  - `partner_id` (Ascending)
  - `created_at` (Descending)
- **Query scope**: Collection

### 3. Bucket Lists Collection

#### Index F: Load bucket list items by partnership_id ordered by createdAt (Descending)
- **Collection ID**: `bucketLists`
- **Fields to index**:
  - `partnership_id` (Ascending)
  - `createdAt` (Descending)
- **Query scope**: Collection

## Quick Setup via Firebase Console

1. **Go to Firebase Console**: https://console.firebase.google.com
2. **Select your project**: `partner-chat-a1af6`
3. **Navigate to**: Firestore Database → Indexes
4. **Click**: "Create Index" button
5. **For each index above**, create it with the specified fields

## Alternative: Use Firebase CLI

If you prefer using the Firebase CLI, you can create a `firestore.indexes.json` file:

```json
{
  "indexes": [
    {
      "collectionGroup": "partners",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "user1_id",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "status",
          "order": "ASCENDING"
        }
      ]
    },
    {
      "collectionGroup": "partners",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "user2_id",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "status",
          "order": "ASCENDING"
        }
      ]
    },
    {
      "collectionGroup": "partners",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "user1_id",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "user2_id",
          "order": "ASCENDING"
        }
      ]
    },
    {
      "collectionGroup": "messages",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "partner_id",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "created_at",
          "order": "ASCENDING"
        }
      ]
    },
    {
      "collectionGroup": "messages",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "partner_id",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "created_at",
          "order": "DESCENDING"
        }
      ]
    },
    {
      "collectionGroup": "bucketLists",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "partnership_id",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "createdAt",
          "order": "DESCENDING"
        }
      ]
    }
  ],
  "fieldOverrides": []
}
```

Then run:
```bash
firebase deploy --only firestore:indexes
```

## Most Likely Index Needed Right Now

Based on the error you're seeing, it's most likely the **bucketLists** index:

**Collection**: `bucketLists`
**Fields**:
- `partnership_id` (Ascending)
- `createdAt` (Descending)

This is needed because we're querying:
```javascript
where('partnership_id', '==', partnershipId)
orderBy('createdAt', 'desc')
```

## Troubleshooting

If you still get index errors:
1. Check the error message - it usually contains a direct link to create the index
2. Wait a few minutes after creating indexes (they can take time to build)
3. Make sure you're using the exact field names as in your code
4. Check that the field types match (string, number, etc.)
