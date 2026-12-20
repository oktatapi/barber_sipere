import db from '../../app/models/modrels.js';

async function up({ context: QueryInterface }) {
  if (db.Service) {
    await db.Service.bulkCreate([
      {
        name: "hajvágás",
        description: "szimpla hajvágás",
        duration_min: 15,
        price: 37,
        is_active: true,
      },
      {
        name: "szakálformázás",
        description: "",
        duration_min: 30,
        price: 250,
        is_active: true,
      },
      {
        name: "szakálfestés",
        description: "",
        duration_min: 45,
        price: 410,
        is_active: false,
      },

    ]);
  } else {
    await QueryInterface.bulkInsert('services', [

    ]);
  }

}

async function down({ context: QueryInterface }) {
  await QueryInterface.bulkDelete('services');
}

export { up, down }
