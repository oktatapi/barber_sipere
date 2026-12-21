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

## Staff endpoints

| Endpoints | Method | Auth | Description |
| - | - | - | - |
| /api/ | GET | no | Get active staff |
| /api/staff?active=false | GET | yes | Get all staff |
| /api/staff/:id | GET | yes | Get a staff |
| /api/staff | POST | no | Create a staff |
| /api/staff/:id | PUT | no | Update a staff |
| /api/staff/:id | DELETE | no | Set inactive a staff |
| /api/staff/:id?force=true | DELETE | no | Delete the staff |

## StaffSchedule endpoints

| Endpoints | Method | Auth | Description |
| - | - | - | - |
| /api/ | GET | no | Get active staffSchedules |
| /api/staffSchedules?active=false | GET | yes | Get all staffSchedules |
| /api/staffSchedules | POST | no | Create a staffSchedules |
| /api/staffSchedules/:id | PUT | no | Update a staffSchedules |
| /api/staffSchedules/:id?force=true | DELETE | no | Set inactive a staffSchedules |
| /api/staffSchedules/:id | DELETE | no | Delte the staffSchedules |
