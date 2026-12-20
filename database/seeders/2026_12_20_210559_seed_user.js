import db from '../../app/models/modrels.js'
import bcrypt from 'bcryptjs'

async function up({context: QueryInterface}) {
  if(db.User) {
    const hashedPassword = await bcrypt.hash('titok', 10);
    await db.User.bulkCreate([
      {
        name: 'mari',
        password: hashedPassword,
        email: 'mari@valahol.lan',
        role: 'admin'
      }
    ]);
  }else {
    await QueryInterface.bulkInsert('users', [

    ]);
  }

}

async function down({context: QueryInterface}) {
  await QueryInterface.bulkDelete('users');
}

export { up, down }
