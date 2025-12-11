/* jshint indent: 2 */

module.exports = function(sequelize, DataTypes) {
    return sequelize.define('capturefile', {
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
      scimagename: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      scdirectoryname: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      screason: {
        type: DataTypes.STRING(255)
      },
      snimagename: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      sndirectoryname: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      snreason: {
        type: DataTypes.STRING(255)
      },
      capdate: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      captime: {
        type: DataTypes.TIME,
        allowNull: false
      },
    }, {
      tableName: 'capturefile'
    });
  };
  