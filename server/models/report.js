"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class report extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define association: report belongs to user
      report.belongsTo(models.user, {
        foreignKey: "userId",
        as: "user",
      });
    }
  }
  report.init(
    {
      description: DataTypes.STRING,
      location: DataTypes.STRING,
      item: DataTypes.STRING,
      imageUrl: DataTypes.STRING,
      reportDate: DataTypes.DATE,
      status: DataTypes.STRING,
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
    },
    {
      sequelize,
      modelName: "report",
    }
  );
  return report;
};
