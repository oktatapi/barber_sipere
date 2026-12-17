import db from '../../app/models/modrels.js';

async function up({context: QueryInterface}) {
  if(db.Staff) {
    await db.Staff.bulkCreate([
      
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
