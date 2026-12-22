import sequelize from '../app/database/database.js'

before(async() => {
  await sequelize.sync({ force: true })
})

let currentSpecFile = null
beforeEach(async function() {
  const file = this.currentTest?.file
  if (file && file !== currentSpecFile) {
    currentSpecFile = file
    await sequelize.sync({ force: true })
  }
})

after(async() => {
  await sequelize.close()
})
