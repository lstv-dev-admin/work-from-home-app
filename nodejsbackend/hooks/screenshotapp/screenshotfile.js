
            const app = require('../../controllers/_app.js');
            const model = require('../../models/index.js').screenshotapp_screenshotfile;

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
            