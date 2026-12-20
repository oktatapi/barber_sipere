import request from 'supertest'
import app from '../app/app.js'

describe.only('/api/services', () => {
    const restype= 'application/json; charset=utf-8'
    var token = null

    it('post /services ', async () => {
      await request(app)
        .post('/api/services')
        .set('Accept', 'application/json')
        .send({
            name: 'Something',
            description: 'Valami',
            duration_min: 15,
            price: 12
        })
        .expect('Content-Type', restype)
        .expect(201)

    })
    it('get /services', async () => {
      await request(app)
        .get('/api/services')
        .set('Accept', 'application/json')
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('put /services/:id', async () => {
      await request(app)
        .put('/api/services/1')
        .set('Accept', 'application/json')
        .send({
            name: 'Another'
        })
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('delete /services/:id', async () => {
      await request(app)
        .delete('/api/services/1')
        .set('Accept', 'application/json')
        .expect(200)
    })
})
