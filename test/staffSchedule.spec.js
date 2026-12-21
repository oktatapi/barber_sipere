import request from 'supertest'
import app from '../app/app.js'

describe.only('/api/staffSchedules', () => {
    const restype= 'application/json; charset=utf-8'
    var token = null

    it('post /staffSchedules', async () => {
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
        .post('/api/staffSchedules')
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
    it('get /staffSchedules', async () => {
      await request(app)
        .get('/api/staffSchedules')
        .set('Accept', 'application/json')
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('put /staffSchedules/:id', async () => {
      await request(app)
        .put('/api/staffSchedules/1')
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
    it('delete /staffSchedules/:id', async () => {
      await request(app)
        .delete('/api/staffSchedules/1')
        .set('Accept', 'application/json')
        .expect(200)
    })
})
