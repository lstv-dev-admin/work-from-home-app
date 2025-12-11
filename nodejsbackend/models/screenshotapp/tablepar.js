/* jshint indent: 2 */

module.exports = function(sequelize, DataTypes) {
    return sequelize.define('tablepar', {
      empcde: {
        type: DataTypes.STRING(15),
        allowNull: false
      },
      gridorder: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      usrcde: {
        type: DataTypes.STRING(15),
        allowNull: false
      }
    }, {
      tableName: 'tablepar'
    });
  };
  