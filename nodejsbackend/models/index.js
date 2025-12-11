'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require('../config/config.js')[env];
const db = {};
const databases = Object.keys(config.databases);
 

/** Add Databases**/
for(let i = 0; i < databases.length; ++i) { 
  let database = databases[i];
  let dbPath = config.databases[database];
  db[database] = new Sequelize( dbPath.database, dbPath.username, dbPath.password, dbPath );

  fs
  .readdirSync(__dirname + `/${database}`)
  .filter(file =>
      (file.indexOf('.') !== 0) &&
      (file !== basename) &&
      (file.slice(-3) === '.js'))
  .forEach(file => {
      // db[database] = 1;
      // logger.info(`./${database}/${file}`)
      const model = db[database].import(__dirname + `/${database}/${file}`);
      db[`${database}_` + model.name] = model;
      // if (database === 'appsystem' && file === 'users.js') {
      // }
    });
  }
  
// Add the Database Models
/* fs

  .readdirSync(__dirname + '/dbase1')
  .filter(file =>
      (file.indexOf('.') !== 0) &&
      (file !== basename) &&
      (file.slice(-3) === '.js'))
  .forEach(file => {
      const model = db['dbase1'].import(path.join(__dirname + '/dbase1', file));
      db['dbase1_' + model.name] = model;
  });

fs
  .readdirSync(__dirname + '/dbase2')
  .filter(file =>
      (file.indexOf('.') !== 0) &&
      (file !== basename) &&
      (file.slice(-3) === '.js'))
  .forEach(file => {
      const model = db['dbase2'].import(path.join(__dirname + '/dbase2', file));
      db['dbase2_' +model.name] = model;
  }); */

// db.sequelize = sequelize;
// db.Sequelize = Sequelize;
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
      db[modelName].associate(db);
  }
});
module.exports = db;
