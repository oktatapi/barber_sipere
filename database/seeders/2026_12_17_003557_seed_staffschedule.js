import db from '../../app/models/modrels.js';

async function up({context: QueryInterface}) {
  if(db.StaffSchedule) {
    await db.StaffSchedule.bulkCreate([
      {
        staff_id: 1,
        day_of_week: 2,
        start_minute:540,
        end_minute: 1080,
        is_active: true
      }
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
