
const express = require('express');
const router = express.Router();
const customRoute = require('./custom.js');
router.use(customRoute.router);

undefined//SCREENSHOTAPP
router.use('/screenshotapp/daytran', require('./screenshotapp/daytran.js'));
router.use('/screenshotapp/employeefile', require('./screenshotapp/employeefile.js'));
router.use('/screenshotapp/screenshotfile', require('./screenshotapp/screenshotfile.js'));
router.use('/screenshotapp/snapshotfile', require('./screenshotapp/snapshotfile.js'));


module.exports = router;
