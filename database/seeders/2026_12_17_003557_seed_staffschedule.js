import db from '../../app/models/modrels.js';

async function up({context: QueryInterface}) {
  if(db.StaffSchedule) {
    await db.StaffSchedule.bulkCreate([
      
    ]);
  }else {
    await QueryInterface.bulkInsert('staffSchedules', [

    ]);
  }

}

async function down({context: QueryInterface}) {
  await QueryInterface.bulkDelete('staffSchedules');
}

export { up, down }
