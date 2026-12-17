# Plan

| Metódus | Végpont | Leírás |
| - | - | - |
| GET | /api/services | Szolgáltatások és időtartamok listázása |
| GET | /api/staff | Fordrászok listázása |
| GET | /api/staff/{staffId}/availability?date=2026-12-20&serviceId=... | Szabad időpontok lekérdezése |
| POST | /api/bookings | Új időpont foglalása |
| GET | /api/bookings/{bookingId} | Foglalás adatainak lekérdezése |
| PATCH | /api/bookings/{bookingId} | Foglalás módosítása vagy lemondása |
| GET | /api/me/bookings | Bejelentkezett vendég foglalásai |
| POST | /api/auth/register | Regisztráció |
| POST | /api/auth/login | Bejelentkezés |
| POST | /api/auth/logout | Kijelentkezés |

## Adminisztrációhoz

| POST, PATCH, DELETE | /api/services | Szolgáltatások kezelése |
| GET, POST, PATCH, DELETE | /api/staff/{staffId}/working-hours | Munkaidő és szabadság kezelése |
| GET | /api/admin/bookings?from=...&to=.. | Foglalások áttekintése |

## Foglalás

A foglalás létrehozásakor a kliens küldje:

* serviceId
* staffId
* startAt
* vendégadatok

Megszorítások:

* A szerver ellenőrizze újra, hogy az időpont szabad-e.
* Az ellenőrzés és a foglalás mentése tranzaksicóban.
* A kezdő- és végidőpontot időzónával együtt tároljuk.
* A státuszhoz használhatnk confirmed, canceled és completed értékek.
* A vendég csak a saját foglalásait kezelheti.
* Az adminisztrációs végpontokat csak a jogosult felhasználók érhetik el.

## Services

```sql
create table services (
    id bigint not null primary key auto_increment,
    name varchar(120) not null,
    description text
    duration_min smallint not null,
    price integer,
    is_active boolean not null default true,

)
```

### Példák

* szakáligazítás: 30 perc
* férfi hajvágás: 45 perc
* Haj + szakáll kombó: 60 perc

Ha a vendég több szolgáltatást választ (vagy egy szolgáltatást), a foglalt idősáv hossza a kiválasztott szolgáltatások összideje lesz.

A duration_min lehetne még duration_minutes.
A duration_min int, pl.: 30, 45, 60.

## Foglalások

Egyik:

* appointments
* bookings

## Staff

* bio: rövid bemutatkozás
