"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("reports", "userId", {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1, // ID Rama, karena data existing kemungkinan milik Rama
      references: {
        model: "users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });

    // Tambahkan index untuk performa yang lebih baik
    await queryInterface.addIndex("reports", ["userId"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("reports", "userId");
  },
};
