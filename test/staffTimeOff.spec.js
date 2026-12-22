import request from 'supertest'
import app from '../app/app.js'

describe('/api/staff-time-offs', () => {
    const restype= 'application/json; charset=utf-8'
    var token = null

    it('post /staff-time-offs ', async () => {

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
        .post('/api/staff-time-offs')
        .set('Accept', 'application/json')
        .send({
            staff_id: 1,
            date: '2027-01-06',
            start_minute: 180,
            end_minute: 200,
            reason: 'Ez mi?'
        })
        .expect('Content-Type', restype)
        .expect(201)

    })
    it('get /staff-time-offs', async () => {
      await request(app)
        .get('/api/staff-time-offs')
        .set('Accept', 'application/json')
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('put /staff-time-offs/:id', async () => {
      await request(app)
        .put('/api/staff-time-offs/1')
        .set('Accept', 'application/json')
        .send({
            staff_id: 1,
            date: '2027-01-07',
            start_minute: 180,
            end_minute: 200,
            reason: 'Ez mi?'
        })
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('delete /staff-time-offs/:id', async () => {
      await request(app)
        .delete('/api/staff-time-offs/1')
        .set('Accept', 'application/json')
        .expect(200)
    })
})
