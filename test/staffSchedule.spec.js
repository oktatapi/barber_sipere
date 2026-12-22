import request from 'supertest'
import app from '../app/app.js'

describe('/api/staff-schedules', () => {
    const restype= 'application/json; charset=utf-8'
    var token = null

    it('post /staff-schedules', async () => {
      await request(app)
        .post('/api/staff')
        .set('Accept', 'application/json')
        .send({
            name: 'Rond Elemér',
            is_active: true
        })
        .expect('Content-Type', restype)
        .expect(201)        
      await request(app)
        .post('/api/staff-schedules')
        .set('Accept', 'application/json')
        .send({
            staff_id: 1,
            day_of_week: 1,
            start_minute: 180,
            end_minute: 200,
            is_active: true
        })
        .expect('Content-Type', restype)
        .expect(201)

    })
    it('get /staff-schedules', async () => {
      await request(app)
        .get('/api/staff-schedules')
        .set('Accept', 'application/json')
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('put /staff-schedules/:id', async () => {
      await request(app)
        .put('/api/staff-schedules/1')
        .set('Accept', 'application/json')
        .send({
            staff_id: 1,
            day_of_week: 1,
            start_minute: 180,
            end_minute: 200,
            is_active: true
        })
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('delete /staff-schedules/:id', async () => {
      await request(app)
        .delete('/api/staff-schedules/1')
        .set('Accept', 'application/json')
        .expect(200)
    })
})
