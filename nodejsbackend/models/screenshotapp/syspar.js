/* jshint indent: 2 */

module.exports = function(sequelize, DataTypes) {
    return sequelize.define('syspar', {
      recid: {
        type: DataTypes.BIGINT,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
      },
      interval: {
        type: DataTypes.INTEGER
      },
      progver: {
        type: DataTypes.STRING(15)
      },
    }, {
      tableName: 'syspar'
    });
  };
  