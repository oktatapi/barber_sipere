# Endpoints

## Services

| Endpoints | Method | Auth | Description |
| - | - | - | - |
| /api/services | GET | no | Get active services |
| /api/services/includeInactive | GET | yes | Get all services |
| /api/services | POST | no | Create a services |
| /api/services/:id | PUT | no | Update a service |
| /api/services/:id | DELETE | no | Set inactive a service |

### All services

Auth only:

* /api/services?includeInactive=true

### Delete a service

* DELETE :8000/api/services/4?force=true

## Audit logs

Method: GET

Endpoint: /api/auditlogs
