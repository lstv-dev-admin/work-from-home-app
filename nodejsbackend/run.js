const childProcess = require("child_process");


var walkSync = async function(dir, filelist) {
    var path = path || require('path');
    var fs = fs || require('fs'),
    files = fs.readdirSync(dir);

    filelist = filelist || [];
    files
    .forEach(function(file) {
        if (fs.statSync(path.join(dir, file)).isDirectory()) {
            filelist = walkSync(path.join(dir, file), filelist);
        } else {
            if (/\.jsc$/.test(file)) {
                const dirx = path.join(__dirname, dir);
                require(path.join(dirx, file));
                console.log(__dirname, dir, file)
                // require(path.join(dir, file));
            }
        }
    })
};
// walkSync('./');
const proc = childProcess.exec("bytenode index.jsc");

// Keeps this wrapper process running
let keepAlive ;
let quit = false;
function keepAliveCallback(){
    if(!quit) keepAlive = setTimeout(keepAliveCallback, 1000);
}
keepAliveCallback();

// Relay stdout and stderr from process until it exits
proc.stdout.on("data", function(data){
    process.stdout.write(data);
});
proc.stderr.on("data", function(data){
    console.log(`xhere: ${data}`)
    process.stderr.write(data);
});
proc.on("exit", function(){
    quit = true;
});