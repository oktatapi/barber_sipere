import request from 'supertest'
import app from '../app/app.js'
import assert from 'node:assert/strict'

describe('/api/staff', () => {
    const restype= 'application/json; charset=utf-8'
    var token = null

    it('post /staff ', async () => {
      await request(app)
        .post('/api/staff')
        .set('Accept', 'application/json')
        .send({
            name: 'Rond Elemér',
            is_active: true
        })
        .expect('Content-Type', restype)
        .expect(201)

    })
    it('post /staff ', async () => {
      await request(app)
        .post('/api/staff')
        .set('Accept', 'application/json')
        .send({
            name: 'Pala Iván',
            is_active: false
        })
        .expect('Content-Type', restype)
        .expect(201)

    })
    it('get /staff', async () => {
      await request(app)
        .get('/api/staff')
        .set('Accept', 'application/json')
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('get /staff tömb és a mérete?', async () => {
      const res = await request(app)
        .get('/api/staff')
        .set('Accept', 'application/json')
        .expect('Content-Type', restype)
        .expect(200)
      
      assert.ok(Array.isArray(res.body.data))
      assert.equal(res.body.data.length, 1)
    })
    it('get /staff?active=false Az összes staff', async () => {
      const res = await request(app)
        .get('/api/staff?active=false')
        .set('Accept', 'application/json')
        .expect('Content-Type', restype)
        .expect(200)
      
      const staffList = res.body.data ?? res.body.staff ?? []
      assert.equal(staffList.length, 2)
    })

    it('put /staff/:id', async () => {
      await request(app)
        .put('/api/staff/1')
        .set('Accept', 'application/json')
        .send({
            name: 'Another'
        })
        .expect('Content-Type', restype)
        .expect(200)
    })
    it('delete /staff/:id inaktív beállítás', async () => {
      await request(app)
        .delete('/api/staff/1')
        .set('Accept', 'application/json')
        .expect(200)
    })
    it('delete /staff/:id?force=true tényleges törlés', async () => {
      await request(app)
        .delete('/api/staff/1')
        .set('Accept', 'application/json')
        .expect(200)     
      
    })
})
