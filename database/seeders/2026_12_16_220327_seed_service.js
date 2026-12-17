import db from '../../app/models/modrels.js';

async function up({context: QueryInterface}) {
  if(db.Service) {
    await db.Service.bulkCreate([
      
    ]);
  }else {
    await QueryInterface.bulkInsert('services', [

    ]);
  }

}

async function down({context: QueryInterface}) {
  await QueryInterface.bulkDelete('services');
}

export { up, down }
