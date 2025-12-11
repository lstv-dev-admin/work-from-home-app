var fs = require('fs-extra');
fs.copy('src/assets/nwjs/package.json','www/package.json');
fs.copy('src/assets/nwjs/node-main.js','www/node-main.js');
fs.copy('src/assets/nwjs/node_modules','www/node_modules');