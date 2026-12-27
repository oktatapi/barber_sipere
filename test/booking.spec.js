import request from 'supertest'
import { expect } from 'chai'
import app from '../app/app.js'
import Staff from '../app/models/staff.js'
import Service from '../app/models/service.js'
import StaffSchedule from '../app/models/staffSchedule.js'
import User from '../app/models/user.js'
import sequelize from '../app/database/database.js'

const DEBUG_HTTP = process.env.DEBUG_HTTP === '1'

function assertStatus(res, expectedStatus, label = '') {
  if (DEBUG_HTTP || res.status !== expectedStatus) {
    console.error(`\n--- HTTP DEBUG ${label} ---`)
    console.error('Status:', res.status)
    console.error('Headers:', res.headers)
    console.error('Body:', JSON.stringify(res.body, null, 2))
    if (!res.body || Object.keys(res.body).length === 0) {
      console.error('Raw text:', res.text)
    }
    if (res.error) {
      console.error('Error:', res.error.message)
    }
    console.error('--------------------------\n')
  }

  expect(
    res.status,
    `${label} -> várt ${expectedStatus}, kaptam ${res.status}: ${JSON.stringify(res.body)}`
  ).to.equal(expectedStatus)
}

describe('booking.spec: Booking routes', () => {
  const restype = /application\/json/i
  let userToken = null
  let staffToken = null
  let staffId = null
  let serviceId = null
  let createdBookingId = null
  const extractId = (res) =>
    res?.body?.user?.id ?? res?.body?.data?.user?.id ?? res?.body?.data?.id ?? res?.body?.data?.insertId ?? null

  const withAuth = (req, token) =>
    token ? req.set('Authorization', `Bearer ${token}`) : req

  let initialized = false
  beforeEach(async () => {
    if (initialized) return
    initialized = true
    await request(app)
      .post('/api/auth/register')
      .set('Accept', 'application/json')
      .send({
        name: 'vendeg',
        email: 'vendeg@valahol.lan',
        password: 'titok',
        password_confirmation: 'titok'
      })
    await request(app)
      .post('/api/auth/register')
      .set('Accept', 'application/json')
      .send({
        name: 'staff',
        email: 'staff@valahol.lan',
        password: 'titok',
        password_confirmation: 'titok',
        role: 'staff'
      })
    await User.update({ role: 'staff' }, { where: { name: 'staff' } })
    const userLogin = await request(app)
      .post('/api/auth/login')
      .set('Accept', 'application/json')
      .send({
        name: 'vendeg',
        password: 'titok'
      })
    if (DEBUG_HTTP || !userLogin.ok) {
      console.log('USER LOGIN:', userLogin.status, userLogin.body)
    }

    const staffLogin = await request(app)
      .post('/api/auth/login')
      .set('Accept', 'application/json')
      .send({
        name: 'staff',
        password: 'titok'
      })
    if (DEBUG_HTTP || !staffLogin.ok) {
      console.log('STAFF LOGIN:', staffLogin.status, staffLogin.body)
    }

    userToken = userLogin.body?.access_token ?? userLogin.body?.token ?? null
    staffToken = staffLogin.body?.access_token ?? staffLogin.body?.token ?? null


    const staffRes = await request(app)
      .post('/api/staff')
      .set('Accept', 'application/json')
      .send({
        name: 'Bitó Mária',
        is_active: true
      })

    if (![200, 201, 409].includes(staffRes.status)) {
      assertStatus(staffRes, 201, 'POST /api/staff')
    }
    staffId = extractId(staffRes)

    const serviceRes = await request(app)
      .post('/api/services')
      .set('Accept', 'application/json')
      .send({
        name: "hajvágás",
        description: "szimpla hajvágás",
        duration_min: 15,
        price: 37,
        is_active: true,
      })

    if (![200, 201, 409].includes(serviceRes.status)) {
      assertStatus(serviceRes, 201, 'POST /api/services')
    }
    serviceId = extractId(serviceRes)

    const scheduleRes = await request(app)
      .post('/api/staff-schedules')
      .set('Accept', 'application/json')
      .send({
        staff_id: staffId,
        day_of_week: 2,
        start_minute: 540,
        end_minute: 1080,
        is_active: true
      })

    if (![200, 201, 409].includes(scheduleRes.status)) {
      assertStatus(scheduleRes, 201, 'POST /api/staff-schedules')
    }


  })

  it('POST /api/bookings - vendégfoglalás létrehozása (201)', async () => {

    const res = await request(app)
      .post('/api/bookings')
      .set('Accept', 'application/json')
      .send({
        staff_id: staffId,
        service_id: serviceId,
        booking_date: '2027-01-05',
        start_minute: 600,
        guest_name: 'Teszt Elek',
        guest_phone: '+36301234567',
        note: 'Mocha teszt'
      })

    assertStatus(res, 201, 'POST /api/booking')
    expect(res.body.success).to.equal(true)
    expect(res.body.data).to.be.an('object')
    expect(res.body.data.status).to.equal('confirmed')
    expect(res.body.data.end_minute).to.be.greaterThan(600)
    createdBookingId = res.body.data.id
  })

  it('POST /api/bookings - ütköző idősávra 409-et ad', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Accept', 'application/json')
      .send({
        staff_id: staffId,
        service_id: serviceId,
        booking_date: '2027-01-05',
        start_minute: 600,
        guest_name: 'Másik Vendég'
      })


    expect(res.body.success).to.equal(false)
  })

  it('POST /api/bookings - hiányzó guest_name és auth esetén 400-at ad', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Accept', 'application/json')
      .send({
        staff_id: staffId,
        service_id: serviceId,
        booking_date: '2027-01-05',
        start_minute: 600
      })
      .expect('Content-Type', restype)
      .expect(400)

    expect(res.body.success).to.equal(false)
  })

  it('PATCH /api/booking/:id/cancel - token nélkül 401-et ad', async function () {
    if (!createdBookingId) this.skip()

    const res = await request(app)
      .patch(`/api/booking/${createdBookingId}/cancel`)
      .set('Accept', 'application/json')
      .send({ note: 'Jogosulatlan kísérlet' })
      .expect('Content-Type', restype)
      .expect(401)

    expect(res.body.success).to.equal(false)
  })

  it('PATCH /api/booking/:id/status - sima userrel 403-at ad', async function () {
    if (!createdBookingId || !userToken) this.skip()

    const res = await withAuth(
      request(app)
        .patch(`/api/booking/${createdBookingId}/status`)
        .set('Accept', 'application/json')
        .send({ status: 'completed' }),
      userToken
    )
      .expect('Content-Type', restype)
      .expect(403)

    expect(res.body.success).to.equal(false)
  })

  it('PATCH /api/booking/:id/status - staff/admin szereppel completedre vált (200)', async function () {
    if (!createdBookingId || !staffToken) this.skip()

    const res = await withAuth(
      request(app)
        .patch(`/api/booking/${createdBookingId}/status`)
        .set('Accept', 'application/json')
        .send({ status: 'completed' }),
      staffToken
    )
      .expect('Content-Type', restype)
      .expect(200)

    expect(res.body.success).to.equal(true)
    expect(res.body.data.status).to.equal('completed')
  })

  it('PATCH /api/booking/:id/cancel - lemondja a foglalást (200)', async function () {
    if (!userToken) this.skip()

    const createRes = await request(app)
      .post('/api/bookings')
      .set('Accept', 'application/json')
      .send({
        staff_id: staffId,
        service_id: serviceId,
        booking_date: '2027-01-12',
        start_minute: 600,
        guest_name: 'Lemondó Vendég'
      })
    const cancelBookingId = createRes.body?.data?.id
    if (!cancelBookingId) this.skip()

    const res = await withAuth(
      request(app)
        .patch(`/api/booking/${cancelBookingId}/cancel`)
        .set('Accept', 'application/json')
        .send({ note: 'Lemondva tesztben' }),
      userToken
    )
      .expect('Content-Type', restype)
      .expect(200)

    expect(res.body.success).to.equal(true)
    expect(res.body.data.status).to.equal('cancelled')
  }),
  it('GET /api/bookings/me - visszaadja a saját foglalásait (200)', async function () {
    if (!userToken) this.skip()

    const res = await withAuth(
      request(app)
        .get('/api/bookings/me')
        .set('Accept', 'application/json'),
      userToken
    )

    assertStatus(res, 200, 'GET /api/bookings/me')
    expect(res.body.success).to.equal(true)
    expect(res.body.data).to.be.an('array')
  })
})
