import db from '../../app/models/modrels.js';

async function up({context: QueryInterface}) {
  if(db.Staff) {
    await db.Staff.bulkCreate([
            {
        name: 'Rond Elemér',
        email: 'rond@valahol.lan',
        bio: 'Hajfestő szakértő',
        phone: '+36(48)123-4565',
        is_active: true,
      },
      {
        name: 'Pala Iván',
        email: 'pala@valahol.lan',
        bio: 'Párásító szakértő',
        phone: '+36(48)123-4567',
        is_active: false
      }
    ]);
  }else {
    await QueryInterface.bulkInsert('staff', [

    ]);
  }

}

async function down({context: QueryInterface}) {
  await QueryInterface.bulkDelete('staff');
}

export { up, down }
