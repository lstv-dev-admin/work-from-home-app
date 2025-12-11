const bytenode = require('bytenode');
const mkdirp = require('mkdirp');
const fsx = require('fs-extra');
const commander = require('commander');
const program = new commander.Command();
const fs = require('fs')
const rimraf = require('rimraf');

program
    .option('-f, --final', 'Final Release')

program.parse(process.argv);

// eslint-disable-next-line no-unused-vars
const deleteFolderRecursive = async function(path) {
    var files = [];
    if( fs.existsSync(path) ) {
        files = fs.readdirSync(path);
        files
        // .filter(e => e != 'node_modules')
        .forEach(function(file){
            var curPath = path + "/" + file;
            if(fs.lstatSync(curPath).isDirectory()) { // recurse
                deleteFolderRecursive(curPath);
            } else { // delete file
                fs.unlinkSync(curPath);
            }
        });
        fs.rmdirSync(path);
    }
};

var walkSync = async function(dir, filelist) {
    var path = path || require('path');
    var fs = fs || require('fs'),
        files = fs.readdirSync(dir);

    const releaseDir = 'release/';
    await rimraf.sync(releaseDir);
    // await deleteFolderRecursive(releaseDir);
    const excludes = [
        'build',
        'release',
        'release.js',
        'help.txt',
        '.eslintrc.json',
        '.gitignore',
        '.sequelizerc',
        'README.md',
        '.vscode',
        'node_modules',
    ];
    if (program.final) {
        excludes.push('.sequelizerc');
        excludes.push('package.json');
        excludes.push('package-lock.json');
        excludes.push('generator.js');
    }

    filelist = filelist || [];
    files.filter(e => !excludes.includes(e) && !/\.sequelizerc-/.test(e))
    .forEach(function(file) {
        if (/\.js$/.test(file) 
            || fs.statSync(path.join(dir, file)).isDirectory()
            // && file !== 'node_modules'
            ) {
            if (fs.statSync(path.join(dir, file)).isDirectory()) {
                filelist = walkSync(path.join(dir, file), filelist);
            }
            else {
                mkdirp(__dirname + '/' + releaseDir + dir, (err) => {
                    
                    // if (!err) {
                        fs.readFile(__dirname + '/' + path.join(dir , file), 'utf8', function (err,data) {
                            if (data) {
                                var result = data.replace(/require\(("|')(.*(?=\/)\/)((.*))\.(js)('|")\)/g, "require('$2$3.jsc')")
                                if (path.join(dir, file) === `models\\index.js`) {
                                    result = result.replace(/\((file\.slice\(-)3(\) === '.)js('\)\))/g, "($14$2jsc$3")
                                }
                                if (!fs.existsSync(__dirname + '/' + releaseDir + dir)) {
                                    mkdirp(__dirname + '/' + releaseDir + dir)
                                }
                                fs.writeFile(__dirname + '/' + releaseDir + path.join(dir , file), result, 'utf8', function (err) {
                                    if (err) return console.log(`err: ${err}`);
                                    bytenode.compileFile({
                                        filename: __dirname + '/' + releaseDir + path.join(dir , file),
                                        output:  __dirname + '/' + releaseDir + path.join(dir,file.replace(/\.js/, '.jsc')) // if omitted, it defaults to '/path/to/your/file.jsc'
                                    });

                                    if (program.final) {
                                        fs.unlinkSync(__dirname + '/' + releaseDir + path.join(dir , file), err => { if(err) { console.log(`unlink: ${err}`) }});
                                    }
                                });                                
                            }
                        });
                    // }
                })
            }
        } else {
            fsx.copySync(path.resolve(__dirname, path.join(dir , file)), __dirname + '/' + releaseDir + path.join(dir , file));
        }
    });
    return filelist;
};

walkSync('./')