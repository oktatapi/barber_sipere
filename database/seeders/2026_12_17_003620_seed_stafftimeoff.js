import db from '../../app/models/modrels.js';

async function up({context: QueryInterface}) {
  if(db.StaffTimeOff) {
    await db.StaffTimeOff.bulkCreate([
      
    ]);
  }else {
    await QueryInterface.bulkInsert('staffTimeOffs', [

    ]);
  }

}

async function down({context: QueryInterface}) {
  await QueryInterface.bulkDelete('staffTimeOffs');
}

export { up, down }
