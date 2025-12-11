const multer = require('multer')
const fs = require('fs')
const mkdirp = require('mkdirp')
const crypto = require('./crypter.js');


var imgStorage = multer.diskStorage({
	destination: (req, res, next) => {
		var path = __dirname + `/../uploads/`;
		if(!fs.existsSync(path)) {
			fs.mkdir(path, (err) => console.log(`[multer.js]: ${err}`));
		}
		fs.exists(path, (exists) => {
			req.filepath = path;
			if(exists) {
				next(null, path);
			} 
			else {
				mkdirp(path, (err) => {
					if(err) {
						res.json({
							error: "Error in folder creation."
						})
						next(null, path);
					}
					next(null, path);
				});
			}
		});
	},
	filename: (req, res, next) => {
		next(null, res.originalname);
    	req.filename = res.originalname;
	}
});
var upload = multer({storage: imgStorage});
module.exports = upload;
