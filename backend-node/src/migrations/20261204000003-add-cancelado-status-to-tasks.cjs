'use strict';

/** @type {import('sequelize-cli').Migration} */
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
