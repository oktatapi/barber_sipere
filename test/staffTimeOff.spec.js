import request from 'supertest'
import app from '../app/app.js'

describe('/api/staffTimeOffs', () => {
    const restype= 'application/json; charset=utf-8'
    var token = null

    it('post /staffTimeOffs ', async () => {
      await request(app)
        .post('/api/staffTimeOffs')
        .set('Accept', 'application/json')
        .send({
            name: 'Something'
        })
        .expect('Content-Type', restype)
        .expect(201)

    })
    it('get /staffTimeOffs', async () => {
      await request(app)
        .get('/api/staffTimeOffs')
        .set('Accept', 'application/json')
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('put /staffTimeOffs/:id', async () => {
      await request(app)
        .put('/api/staffTimeOffs/1')
        .set('Accept', 'application/json')
        .send({
            name: 'Another'
        })
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('delete /staffTimeOffs/:id', async () => {
      await request(app)
        .delete('/api/staffTimeOffs/1')
        .set('Accept', 'application/json')
        .expect(200)
    })
})
