# API Documentation - Workspace Sync

## Authentication API

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "email": "user@example.com"
}
```

### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com", 
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "email": "user@example.com"
}
```

Set cookie: `astrolab_session`

### Logout User
```http
POST /api/auth/logout
```

**Response:** 204 No Content

### Get Current User
```http
GET /api/auth/me
```

**Response:**
```json
{
  "email": "user@example.com"
}
```

**Returns null** if not authenticated (401)

## Workspace API

### Save/Update Workspace Snapshot
```http
PUT /api/workspace/{slot}
Content-Type: application/json

{
  "base_version": 42,
  "payload": {...}
}
```

**Response:**
```json
{
  "slot": "main",
  "version": 43,
  "created_at": "2026-01-01T00:00:00"
}
```

**Status Codes:**
- 201 Created - Snapshot saved
- 409 Conflict - Version conflict (see `current_version` in response body)

### Get Latest Workspace Snapshot
```http
GET /api/workspace/{slot}/latest
```

**Response:**
```json
{
  "slot": "main",
  "version": 42,
  "payload": {...},
  "created_at": "2026-01-01T00:00:00"
}
```

**Returns null** if no snapshot exists (404)

### Get Workspace History
```http
GET /api/workspace/{slot}/history
```

**Response:**
```json
{
  "slot": "main",
  "snapshots": [
    {
      "version": 42,
      "size": 1234,
      "created_at": "2026-01-01T00:00:00"
    }
  ]
}
```

## Error Responses

All error responses follow this format:

```json
{
  "detail": "Error description"
}
```

### Common Errors

- **401 Unauthorized**: Not authenticated
- **403 Forbidden**: Access denied
- **404 Not Found**: Resource not found
- **409 Conflict**: Version conflict (includes `current_version` field)
- **422 Unprocessable Entity**: Invalid input
- **500 Internal Server Error**: Server error
