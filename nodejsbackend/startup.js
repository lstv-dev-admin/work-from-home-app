var AutoLaunch = require('auto-launch');
const commander = require('commander');
const program = new commander.Command();
const path = require('path');

program
    .option('-a, --appname <name>', 'application name')
    .option('-p, --path <path>', 'path | directory')
    .option('-d, --disable', 'disable?')
    .parse(process.argv)
console.log(program.opts())
var AutoLauncher = new AutoLaunch({
    name: program.appname,
    path: path.join(__dirname, program.path),
    isHidden: true
});
if (!program.disable) {
    AutoLauncher.isEnabled()
    .then(function(isEnabled){
        if(isEnabled){
            return;
        }
        AutoLauncher.enable();
    })
    .catch(function(err){
        console.log(`ERR: ${err}`)
        // handle error
    });
} else {
    AutoLauncher.disable();
}