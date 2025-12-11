
            const express = require('express');
            const BaseCtrl = require('../../controllers/screenshotapp/screenshotfile.js');
            const router = express.Router();

            router.post('/', BaseCtrl.Create);
            router.get('/', BaseCtrl.Read);
            router.patch('/', BaseCtrl.Patch);
            router.put('/:id', BaseCtrl.UpdateOne);
            router.put('/', BaseCtrl.BulkUpdate);
            router.delete('/:id', BaseCtrl.DeleteOne);
            router.delete('/', BaseCtrl.BulkDelete);

            module.exports = router;
            