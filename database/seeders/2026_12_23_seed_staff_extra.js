import db from '../../app/models/modrels.js';

async function up({context: QueryInterface}) {
  if(db.Staff) {
    const staffData = [
      {
        id: 3,
        name: 'Kovács Béla',
        email: 'kovacs.bela@barber.hu',
        bio: 'Klasszikus férfias vágások és reggeli rutin.',
        phone: '+36 30 111 2233',
        is_active: true,
        user_id: 3,
      },
      {
        id: 4,
        name: 'Nagy Tamás',
        email: 'nagy.tamas@barber.hu',
        bio: 'Modern stílus, fades és textúrák.',
        phone: '+36 30 222 3344',
        is_active: true,
        user_id: 4,
      },
      {
        id:5,
        name: 'Fal István',
        email: 'fal.istvan@barber.hu',
        bio: 'Szakáll- és borostyán-special.',
        phone: '+36 30 333 4455',
        is_active: true,
        user_id: 5,
      },
      {
        id: 6,
        name: 'Trend Árpád',
        email: 'toth.gabor@barber.hu',
        bio: 'Gyors, precíz vágások.',
        phone: '+36 30 444 5566',
        is_active: true,
        user_id: 6,
      },
      {
        id: 7,
        name: 'Tóhegyi hajmester',
        email: 'horvath.peter@barber.hu',
        bio: 'Hosszú haj és kreatív formázás.',
        phone: '+36 30 555 6677',
        is_active: true,
        user_id: 7,
      },
    ];

    for (const data of staffData) {
      const [staff] = await db.Staff.findOrCreate({
        where: { email: data.email },
        defaults: data,
      });

      for (let day = 1; day <= 6; day++) {
        await db.StaffSchedule.findOrCreate({
          where: { staff_id: staff.id, day_of_week: day },
          defaults: {
            staff_id: staff.id,
            day_of_week: day,
            start_minute: 540,   // 09:00
            end_minute: 1080,    // 18:00
            is_active: true,
          },
        });
      }
    }
  } else {
    await QueryInterface.bulkInsert('staff', [

    ]);
  }

}

async function down({context: QueryInterface}) {
  if (db.Staff) {
    const emails = [
      'kovacs.bela@barber.hu',
      'nagy.tamas@barber.hu',
      'szabo.andras@barber.hu',
      'toth.gabor@barber.hu',
      'horvath.peter@barber.hu',
    ];
    const staff = await db.Staff.findAll({ where: { email: emails }, attributes: ['id'] });
    const ids = staff.map((s) => s.id);
    if (ids.length > 0) {
      await db.StaffSchedule.destroy({ where: { staff_id: ids } });
      if (db.StaffTimeOff) {
        await db.StaffTimeOff.destroy({ where: { staff_id: ids } });
      }
      if (db.Booking) {
        await db.Booking.destroy({ where: { staff_id: ids } });
      }
      await db.Staff.destroy({ where: { id: ids } });
    }
  } else {
    await QueryInterface.bulkDelete('staff');
  }
}

export { up, down }
