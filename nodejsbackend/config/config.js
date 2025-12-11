const { PWDTYPE } = require('../enums/pwd-enum.js');
module.exports = {
  ENC_KEY: 'OTJkNDNkZjU0OWQxODBhYzE4NjMxZjRkYThmODhjNGE=',
  JWT_SECRET: 'lstventures',
  BCRYPTSALT: 10,
  PASSWORDTYPE: PWDTYPE.SHA1,
  JWT_SECRET2: {
    default: 'lstventures',
    lstv_dbsystem: 'dbsystem_lstventures',
  },
  development: {
    databases: {
      screenshotapp: {
        name: 'screenshotapp',
        alter: true,
        username: 'root', //server lstuser
        password: 'sql', //server lstv@2020
        database: 'screenshotapp',
        host: 'localhost', //server 31.220.52.132
        logging: false,
        dialect: 'mysql',
        define: {
          underscored: false,
          freezeTableName: false,
          timestamps: false,
          charset: 'utf8',
          collate: 'utf8_unicode_ci'
        },
        sync: true
      }
    },
  },
  production: {
    databases: {
      screenshotapp: {
        name: 'screenshotapp',
        alter: false,
        username: 'root',
        password: 'sql',
        database: 'screenshotapp',
        host: '127.0.0.1',
        logging: false,
        dialect: 'mysql',
        define: {
          underscored: false,
          freezeTableName: false,
          timestamps: false,
          charset: 'utf8',
          collate: 'utf8_unicode_ci'
        },
        sync: true
      }
    },
  },
};
