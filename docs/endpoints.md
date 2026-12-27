# Endpoints

## Services

| Végpont | Metódus | Auth | Leírás |
| - | - | - | - |
| /api/services | GET | nem | Aktív szolgáltatások letöltése |
| /api/services?includeInactive=true | GET | nem | Minden szolgáltatás letöltése |
| /api/services | POST | igen | Szolgáltatás létrehozása |
| /api/services/:id | PUT | igen | Szolgáltatás frissítése |
| /api/services/:id | DELETE | igen | Szolgáltatás inkatívba állítása |
| /api/services/:id?force=true | DELETE | igen | Szolgáltatás végleges törlése |

### Új szolgáltatás

* Metódus: POST
* Végpont: /api/services

```json
{
    name: "hajvágás",
    description: "szimpla hajvágás",
    duration_min: 15,
    price: 37,
    is_active: true,
}
```

### All services

Auth only:

* /api/services?includeInactive=true

### Delete a service

* DELETE :8000/api/services/4?force=true

### Szolgáltatás módosítása

* Metódus: PUT
* Végpont: /api/services

```json
{
    name: "hajvágás",
    description: "szimpla hajvágás",
    duration_min: 15,
    price: 37,
    is_active: true,
}
```

### Szolgáltatás inkatíválása vagy törlése

Inaktívba állítás:

* Metódus: DELETE
* Végpont: /api/services/30

Tényleges törlés:

* Metódus: DELETE
* Végpont: /api/services/30/force=true

## Audit logs

Method: GET

Endpoint: /api/auditlogs

## Staff endpoints

| Végpont | Metódus | Auth | Leírás |
| - | - | - | - |
| /api/staff | GET | no | Get active staff |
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

### Create művelet

Munkarend felvétele:

```json
{
    staff_id: 1,
    day_of_week: 2,
    start_minute:540,
    end_minute: 1080,
    is_active: true
}
```

A day_of_week esetén:

| Szám | Jelentés |
| - | - |
| 0 | vasárnap |
| 1 | hétfő |
| 2 | kedd |
| 3 | szerda |
| 4 | csütörtök |
| 5 | péntek |
| 6 | szombat |

## Időpontfoglalás

Booking.

```json
{
    staff_id: 1,
    service_id: 1,
    booking_date: '2027-01-05',
    start_minute: 600,
    guest_name: 'Tona Ármin'
}
```
