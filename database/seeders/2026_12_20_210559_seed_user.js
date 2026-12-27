import db from '../../app/models/modrels.js'
import bcrypt from 'bcryptjs'
import { Op } from 'sequelize'

async function up({context: QueryInterface}) {
  if(db.User) {
    const hashedPassword = await bcrypt.hash('titok', 10);
    await db.User.bulkCreate([
      {
        id: 1,
        name: 'mari',
        full_name: 'Admin Mária',
        password: hashedPassword,
        email: 'mari@valahol.lan',
        role: 'admin'
      },
      {
        id: 2,
        name: 'staff',
        full_name: 'Staff Ernő',
        password: hashedPassword,
        email: 'staff@valahol.lan',
        role: 'staff'
      },
      {
        id: 3,
        name: 'bela',
        full_name: 'Kovács Béla',
        password: hashedPassword,
        email: 'kovacs@valahol.lan',
        role: 'staff'
      },
      {
        id: 4,
        name: 'nagy',
        full_name: 'Nagy Tamás',
        password: hashedPassword,
        email: 'peti@valahol.lan',
        role: 'staff'
      },
      {
        id: 5,
        name: 'pista',
        full_name: 'Fal István',
        password: hashedPassword,
        email: 'istvan@valahol.lan',
        role: 'staff'
      },
      {
        id: 6,
        name: 'arpi',
        full_name: 'Trend Árpád',
        password: hashedPassword,
        email: 'arpad@valahol.lan',
        role: 'staff'
      },
      {
        id: 7,
        name: 'ati',
        full_name: 'Tóhegyi Attila',
        password: hashedPassword,
        email: 'arpad@valahol.lan',
        role: 'staff'
      },
      {
        id: 8,
        name: 'dani',
        full_name: 'Ron Dániel',
        password: hashedPassword,
        email: 'dani@valahol.lan',
        role: 'customer'
      },
      {
        id: 9,
        name: 'elemer',
        full_name: 'Rond Elemér',
        password: hashedPassword,
        email: 'dani@valahol.lan',
        role: 'staff'
      },
      {
        id: 10,
        name: 'ivan',
        full_name: 'Pala Iván',
        password: hashedPassword,
        email: 'pala@valahol.lan',
        role: 'staff'
      },

    ]);
  }else {
    await QueryInterface.bulkInsert('users', [

    ]);
  }

}

async function down({context: QueryInterface}) {
  await QueryInterface.bulkDelete('bookings', { customer_id: { [Op.ne]: null } });
  await QueryInterface.bulkDelete('users');
}

export { up, down }
