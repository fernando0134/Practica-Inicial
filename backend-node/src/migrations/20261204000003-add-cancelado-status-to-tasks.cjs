// migrations/20261204000003-add-cancelado-status-to-tasks.cjs
'use strict';

//** @type {import('sequelize-cli').Migration} */
/** @type {import('sequelize-cli').Migration} */

//funcion para agregar el estado cancelado a la tabla tareas
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      'ALTER TYPE "enum_tasks_status" ADD VALUE IF NOT EXISTS \'cancelado\';'
    );
  },

  async down(queryInterface) {

    await queryInterface.sequelize.query(
      'UPDATE "tasks" SET "status" = \'pendiente\' WHERE "status" = \'cancelado\';'
    );
  },
};
