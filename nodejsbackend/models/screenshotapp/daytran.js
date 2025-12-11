/* jshint indent: 2 */

module.exports = function(sequelize, DataTypes) {
  return sequelize.define('daytran', {
    empcde: {
      type: DataTypes.STRING(15),
      allowNull: false
    },
    time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    type: {
      type: DataTypes.STRING(5),
      allowNull: false
    },
    recid: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true
    }
  }, {
    tableName: 'daytran'
  });
};
