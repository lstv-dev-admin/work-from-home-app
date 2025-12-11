/* jshint indent: 2 */

module.exports = function(sequelize, DataTypes) {
  return sequelize.define('snapshotfile', {
    recid: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true
    },
    empcde: {
      type: DataTypes.STRING(15),
      allowNull: false
    },
    imagename: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    directoryname: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    trankey: {
      type: DataTypes.STRING(30),
      allowNull: true
    },
    tranrun: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    reason: {
      type: DataTypes.STRING(255)
    }
  }, {
    tableName: 'snapshotfile'
  });
};
