srequire('dotenv').config()
const fs = require('fs');
const env = process.env.ISPRODUCTION || false;
const config = require('./config/config.js')[env === "true" ? 'production' : 'development'];
const commander = require('commander');
const program = new commander.Command();
program
  .option('-m, --models', 'include models')
  .option('-r, --routes', 'include routes')
  .option('-s, --seeds', 'include seeds')
  .option('-c, --controllers', 'include controllers')
  .option('-h, --hooks', 'include hooks')
  .option('-d, --debug', 'debug')
  .option('-n, --tbname <name>', 'table name')
  .option('-db, --dbname <name>', 'selected dbname')
  .option('-mu, --multi', 'multi-company')
  .option('-fm, --fmodels', 'frontend-models')
  .parse(process.argv)

let routeIndexBody, hooksIndexBody = ``;

fs.readdirSync('./models/')
  .filter(e => e != 'index.js')
  .forEach(dbname => {
    routeIndexBody += `//${dbname.toUpperCase()}\n`;

    // CREATE .sequelize-[dbname] file for generator of seeders
    if (program.seeds) {
      fs.writeFile(`.sequelizerc-${dbname}`, `
const path = require('path');

module.exports = {
    "config": path.resolve('./config', 'config.js'),
    "models-path": path.resolve('./models/'),
    "seeders-path": path.resolve('./seeders/${dbname}'),
    "migrations-path": path.resolve('./migrations/${dbname}')
 };
`, () => { });
    } // -------------------------------> END

    fs.readdirSync(`./models/${dbname}`)
      .forEach(x => {

        const model = x.replace('.js', '');
        const routerDir = `./routes/${dbname}`;
        if (program.tbname && program.dbname) {
          if (dbname !== program.dbname || model !== program.tbname) {
            return;
          }
        }
        if (!fs.existsSync(routerDir)) {
          fs.mkdirSync(routerDir);
        }
        //Hooks Body
        hooksIndexBody += `require('./${dbname}/${model}.js');\n`;
        if (program.debug) {
          routeIndexBody += `router.use('/${config.databases[dbname].name}/${model}', passport.authenticate('jwt', { session: false }), require('./${dbname}/${model}.js'));\n`;
        } else {
          routeIndexBody += `router.use('/${config.databases[dbname].name}/${model}', require('./${dbname}/${model}.js'));\n`;
        }

        // FRONTEND MODEL GENERATOR START
        if (program.fmodels) {
          const frontendModelDir = `../src/app/core/${config.databases[dbname].name}`;
          let frontendModelBody = `export interface ${toPascalCase(model.replace('file', ''))} {\n`;
          const db = require('./models/index.js');
          let modelAttributes = db[`${config.databases[dbname].name}_${model}`].rawAttributes;
          if (!fs.existsSync(frontendModelDir)) {
            fs.mkdirSync(frontendModelDir);
          }
          modelAttributes = Object.values(modelAttributes);
          modelAttributes.forEach(field => {
            let dataType = '';
            switch (field.type.constructor.name) {
              case 'STRING':
              case 'VARCHAR':
              case 'TEXT':
                dataType = 'string';
                break;
              case 'INTEGER':
              case 'BIGINT':
              case 'DECIMAL':
              case 'DOUBLE':
                dataType = 'number';
                break;
              case 'DATE':
                dataType = 'Date';
                break;
            }
            frontendModelBody += `${field.fieldName}: ${dataType};\n`;
          })

          frontendModelBody += '}';

          fs.writeFile(frontendModelDir + `/${model}.model.ts`, frontendModelBody, () => { });
        }

        // [ROUTES] CREATE ROUTE FILES TO ROUTE FOLDER DEPEND ON DBASE NAME Eg. Dbase1/{fieldname}
        if (program.routes) {
          fs.writeFile(routerDir + `/${model}.js`, `
            const express = require('express');
            const BaseCtrl = require('../../controllers/${dbname}/${model}.js');
            const router = express.Router();

            router.post('/', BaseCtrl.Create);
            router.get('/', BaseCtrl.Read);
            router.patch('/', BaseCtrl.Patch);
            router.put('/:id', BaseCtrl.UpdateOne);
            router.put('/', BaseCtrl.BulkUpdate);
            router.delete('/:id', BaseCtrl.DeleteOne);
            router.delete('/', BaseCtrl.BulkDelete);

            module.exports = router;
            `, () => { });
        } // -------------------------------> END ROUTES

        // [CONTROLLERS] CREATE CONTROLLER FILES
        if (program.controllers) {
          const ctrlDir = `./controllers/${dbname}`;
          if (!fs.existsSync(ctrlDir)) {
            fs.mkdirSync(ctrlDir);
          }
          if (!program.multi) {
            fs.writeFile(ctrlDir + `/${model}.js`, `
            const LstvController = require('../_LstvController.js');
            const model = require('../../models/index.js').${dbname}_${model};
            module.exports = new LstvController(model);
            `, () => { });
          } else {
            fs.writeFile(ctrlDir + `/${model}.js`, `
            const LstvController = require('../_LstvController.js');
            const model = require('../../models/index.js').${dbname}_${model};
            module.exports = new LstvController('${model}','${dbname}');
            `, () => { });
          }
        } // -------------------------------> END CONTROLLERS

        // [HOOKS] CREATE HOOKS
        if (program.hooks) {
          const ctrlDir = `./hooks/${dbname}`;
          if (!fs.existsSync(ctrlDir)) {
            fs.mkdirSync(ctrlDir);
          }
          fs.writeFile(ctrlDir + `/${model}.js`, `
            const app = require('../../controllers/_app.js');
            const model = require('../../models/index.js').${dbname}_${model};

            // A hook that is run before validation
            model.addHook("beforeValidate", async (instance, options) => {});

            // A hook that is run after validation
            model.addHook("afterValidate", async (instance, options) => {});

            // A hook that is run when validation fails
            model.addHook("validationFailed", async (instance, options, error) => {});

            // A hook that is run before creating a single instance
            model.addHook("beforeCreate", async (attributes, options) => {});

            // A hook that is run after creating a single instance
            model.addHook("afterCreate", async (attributes, options) => {});

            // A hook that is run before creating or updating a single instance, It proxies 'beforeCreate' and 'beforeUpdate'
            model.addHook("beforeSave", async (attributes, options) => {});

            // A hook that is run before upserting
            model.addHook("beforeUpsert", async (attributes, options) => {});

            // A hook that is run after upserting
            model.addHook("afterUpsert", async (values, options) => {});

            // A hook that is run after creating or updating a single instance, It proxies 'afterCreate' and 'afterUpdate'
            model.addHook("afterSave", async (attributes, options) => {});

            // A hook that is run before destroying a single instance
            model.addHook("beforeDestroy", async (instance, options) => {});

            // A hook that is run after destroying a single instance
            model.addHook("afterDestroy", async (instance, options) => {});

            // A hook that is run before restoring a single instance
            model.addHook("beforeRestore", async (instance, options) => {});

            // A hook that is run after restoring a single instance 
            model.addHook("afterRestore", async (instance, options) => {});

            // A hook that is run before updating a single instance
            model.addHook("beforeUpdate", async (instance, options) => {});

            // A hook that is run after updating a single instance
            model.addHook("afterUpdate", async (instance, options) => {});

            // A hook that is run before creating instances in bulk
            model.addHook("beforeBulkCreate", async (instances, options) => {});

            // A hook that is run after creating instances in bulk
            model.addHook("afterBulkCreate", async (instances, options) => {});

            // A hook that is run before destroying instances in bulk
            model.addHook("beforeBulkDestroy", async (options) => {});

            // A hook that is run after destroying instances in bulk
            model.addHook("afterBulkDestroy", async (options) => {});

            // A hook that is run before restoring instances in bulk
            model.addHook("beforeBulkRestore", async (options) => {});

            // A hook that is run after restoring instances in bulk
            model.addHook("afterBulkRestore", async (options) => {});

            // A hook that is run before updating instances in bulk
            model.addHook("beforeBulkUpdate", async (options) => {});

            // A hook that is run after updating instances in bulk
            model.addHook("afterBulkUpdate", async (options) => {});

            // A hook that is run before a find (select) query
            model.addHook("beforeFind", async (options) => {});

            // A hook that is run before a find (select) query, after any { include: {all: ...} } options are expanded
            model.addHook("beforeFindAfterExpandIncludeAll", async (options) => {});

            // A hook that is run before a find (select) query, after all option parsing is complete
            model.addHook("beforeFindAfterOptions", async (options) => {});

            // A hook that is run after a find (select) query
            model.addHook("afterFind", async (instance, options) => {});

            // A hook that is run before a count query
            model.addHook("beforeCount", async (options) => {});

            // A hook that is run before a define call
            model.addHook("beforeDefine", async (attributes, options) => {});

            // A hook that is run after a define call
            model.addHook("afterDefine", async () => {});

            // A hook that is run before Sequelize() call
            model.addHook("beforeInit", async (config, options) => {});

            // A hook that is run after Sequelize() call
            model.addHook("afterInit", async (sequelize) => {});

            // A hook that is run before a connection is created
            model.addHook("beforeConnect", async (config) => {});

            // A hook that is run after a connection is created
            model.addHook("afterConnect", async () => {});

            // A hook that is run before a connection is disconnected
            model.addHook("beforeDisconnect", async (connection) => {});

            // A hook that is run after a connection is disconnected
            model.addHook("afterDisconnect", async (connection) => {});

            // A hook that is run before Model.sync call
            model.addHook("beforeSync", async (option) => {});

            // A hook that is run after Model.sync call
            model.addHook("afterSync", async (options) => {});

            // A hook that is run before sequelize.sync call
            model.addHook("beforeBulkSync", async (options) => {});

            // A hook that is run after sequelize.sync call
            model.addHook("afterBulkSync", async (options) => {});
            `, () => { });
        } // -------------------------------> END HOOKS


        // ----------------------> ITERATION END
      });
  })

// [INDEX FILE]

// APPEND TO INDEX JS ROUTE
if (program.routes) {
  fs.unlink('./routes/index.js', () => {
    fs.writeFile('./routes/index.js',
      `
const express = require('express');
const router = express.Router();
const customRoute = require('./custom.js');
router.use(customRoute.router);

${routeIndexBody}

module.exports = router;
`, () => { })
  });
} // -------------------------------> END

// APPEND TO INDEX JS HOOKS
if (program.hooks) {
  fs.unlink('./hooks/index.js', () => {
    fs.writeFile('./hooks/index.js', hooksIndexBody, () => { })
  });
} // -------------------------------> END


function toPascalCase(string) {
  return `${string}`
    .replace(new RegExp(/[-_]+/, 'g'), ' ')
    .replace(new RegExp(/[^\w\s]/, 'g'), '')
    .replace(
      new RegExp(/\s+(.)(\w+)/, 'g'),
      ($1, $2, $3) => `${$2.toUpperCase() + $3.toLowerCase()}`
    )
    .replace(new RegExp(/\s/, 'g'), '')
    .replace(new RegExp(/\w/), s => s.toUpperCase());
}