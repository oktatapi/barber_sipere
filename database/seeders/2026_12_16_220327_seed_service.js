import db from '../../app/models/modrels.js';

async function up({ context: QueryInterface }) {
  if (db.Service) {
    await db.Service.bulkCreate([
      {
        name: "Szakállformázás",
        description: "Szakáll igazítása, kontúrozása pengével vagy géppel, szakállápoló olajjal.",
        duration_min: 30,
        price: 250,
        is_active: true,
      },
      {
        name: "Klasszikus hajvágás",
        description: "Ollós és gépi hajvágás, hajmosás és formázás.",
        duration_min: 45,
        price: 450,
        is_active: true,
      },
      {
        name: "Gépi hajvágás",
        description: "Egységes hosszúságú hajvágás géppel, nyakborotválással.",
        duration_min: 20,
        price: 300,
        is_active: true,
      },
      {
        name: "Skin Fade hajvágás",
        description: "Átmenetes hajvágás nullától, precíz kontúrozással és stylinggal.",
        duration_min: 45,
        price: 500,
        is_active: true,
      },
      {
        name: "Hajvágás és szakálligazítás",
        description: "Komplett hajvágás és szakállformázás forró törölközővel.",
        duration_min: 60,
        price: 650,
        is_active: true,
      },
      {
        name: "Tradicionális borotválás",
        description: "Arcborotválás pengével, forró törölközős puhítással és bőrnyugtatással.",
        duration_min: 30,
        price: 350,
        is_active: true,
      },
      {
        name: "Gyermek hajvágás",
        description: "Hajvágás 12 éves korig, kíméletes és gyors kivitelezés.",
        duration_min: 30,
        price: 300,
        is_active: true,
      },
      {
        name: "Hajmosás és fejmasszázs",
        description: "Frissítő hajmosás prémium samponnal és relaxáló fejmasszázzsal.",
        duration_min: 15,
        price: 150,
        is_active: true,
      },
      {
        name: "Fekete maszkos arckezelés",
        description: "Mélytisztító, mitesszer-eltávolító arcmaszk és hidratálás.",
        duration_min: 25,
        price: 250,
        is_active: true,
      },
      {
        name: "Orr- és fülszőr gyantázás",
        description: "Gyors és higiénikus szőrtelenítés kíméletes gyantával.",
        duration_min: 10,
        price: 100,
        is_active: true,
      }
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
