/* jshint indent: 2 */

module.exports = function(sequelize, DataTypes) {
  return sequelize.define('employeefile', {
    empcde: {
      type: DataTypes.STRING(15),
      allowNull: false,
      primaryKey: true
    },
    imglocation: {
      type: DataTypes.STRING(255),
      allowNull: false
    }
  }, {
    tableName: 'employeefile'
  });
};
