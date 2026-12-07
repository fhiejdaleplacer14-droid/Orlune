# ORLUNE — API Reference

Base URL (local): `http://localhost:8000/api/v1`

All endpoints are versioned under `/api/v1`. Breaking changes require a new version prefix.

## Response Conventions

**Success**

```json
{
  "data": { },
  "meta": { }
}
```

- `data` is always present: an object for single resources, an array for collections.
- `meta` is optional (pagination, counts).
- Paginated lists will use Laravel's resource pagination (`data`, `links`, `meta`).

**Error**

```json
{
  "message": "The given data was invalid.",
  "errors": { "field": ["Reason."] }
}
```

- `errors` appears only for validation failures (HTTP 422).
- All `/api/*` routes return JSON errors, never HTML.

**Status codes:** `200` OK · `201` Created · `204` No Content · `401` Unauthenticated · `403` Forbidden · `404` Not Found · `422` Validation failed · `429` Rate limited · `500` Server error.

## Endpoints

### System

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | Public | API and database connectivity check |

`GET /api/v1/health` → `200`

```json
{
  "data": {
    "status": "ok",
    "api_version": "v1",
    "services": { "database": "ok" }
  }
}
```

If PostgreSQL is unreachable the response is `503` with `"status": "degraded"` and `"database": "unavailable"`. No connection details or error messages are exposed.

Endpoints for products, articles, collections, admin and so on are documented as they are built (Phase 2 onward).
