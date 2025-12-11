module.exports = function(sequelize, DataTypes) {
    return sequelize.define('userfile', {
      usrcde: {
        type: DataTypes.STRING(15),
        allowNull: false,
        primaryKey: true
      },
      usrpwd: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      monitorsetup: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
    }, {
      tableName: 'userfile'
    });
  };
  