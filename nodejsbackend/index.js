require('dotenv').config()
const app = require('./app.js');
const http = require('http');
const server = http.createServer(app);
const db = require('./models/index.js');
const clear = require('clear');
const io = require('socket.io')(server);
const path = require('path');
const notifier = require('node-notifier');
const winston = require('winston');
const fs = require('fs');
var ioNotifier = require('socket.io-client');
var socketNotifier = ioNotifier.connect('http://127.0.0.1:5871', { reconnect: true });
const childProcess = require("child_process");
const { saveScreenshot, saveSnapshot, getSnapshot, getScreenshot, saveCaptures, getCaptures } = require('./controllers/_app.js');

const { spawn } = require('child_process');

const moment = require('moment-timezone');
moment.tz.setDefault("Asia/Manila");
// import moment from "moment-timezone";

const { getHeapSnapshot } = require('v8');

// var desktopIdle = require('desktop-idle');
// setInterval(CONSOLE, 1000);
// function CONSOLE() {
//     console.log(desktopIdle.getIdleTime())
// }
// console.log(desktopIdle.getIdleTime());
// const ls = spawn( 'SnoreToast', [ '-t', 'LSTV', '-m', 'Server starting.', '-w' ] );
// ls.stdout.on( 'data', data => {
//     console.log( `stdout: ${data}` );
// } );

socketNotifier.on('connect', function (socket) {
    global.socketNotifier = socket;
});
// var ngserver = require('pushstate-server');

// const logger = winston.createLogger({
//   level: 'info',
//   format: winston.format.json(),
//   defaultMeta: { service: 'user-service' },
//   transports: [
//     new winston.transports.File({ filename: path.join(__dirname + '/logs/info.log'), level: 'info' }),
//     new winston.transports.File({ filename: path.join(__dirname + '/logs/error.log'), level: 'error' }),
//     new winston.transports.File({ filename: path.join(__dirname + '/logs/combined.log') })
//   ]
// });

// const log = console.log;
// console.log = function() {
//     log.apply(console, arguments);
//     // Print the stack trace
//     console.trace();
// };

/* notifier.notify({
    title: 'LSTV',
    message: `Server starting.`,
    // icon: path.join(__dirname, 'assets/images/lst.png'), // Absolute path (doesn't work on balloons)
    sound: true, // Only Notification Center or Windows Toasters
    wait: true // Wait with callback, until user action is taken against notification
}); */
// socketNotifier.emit('notif', `Server starting.`);
childProcess.exec('SnoreToast -t LSTV -m "Server starting." -w');
// global
global.clear = clear;
// global.logger = logger;
const PORT = process.env.LSTV_PORT || 5873;

db.screenshotapp.sync({ alter: db.screenshotapp.options.alter }).then(() => {
    io.on('connection', (socket) => {

        global.socket = socket;
        socket.on('SENDFIELD', (field) => {
            global.progressField = field;
        });
        socket.on('captures', async function (data) {
            await saveCaptures(data);
            var xcapture = await getCaptures(data);
            socket.emit('screenshot_lastlog', xcapture);
            io.emit('saved', 'saved');
            
        });
        socket.on('screenshot', async function (data) {
            await saveScreenshot(data);
            var xscreen = await getScreenshot(data);
            socket.emit('screenshot_lastlog', xscreen);
            io.emit('saved', 'saved');
        });
        socket.on('snapshot', async function (data) {
            await saveSnapshot(data);
            var xsnap = await getSnapshot(data);
            socket.emit('snapshot_lastlog', xsnap);
            
        });

        socket.on('test', function(data){
            console.log(data);
        });
        
    });
    server.listen(PORT, () => {
        childProcess.exec('SnoreToast -t LSTV -m "Server running on port ' + PORT + '." -w');
        
        // console.log(`Timezone: ${moment()}`);
        // console.log(`America: ${moment().tz("America/Los_Angeles")}`);
        // socketNotifier.emit('notif', `Server running on port ${PORT}.`);
        // notifier.notify(
        //     {
        //       title: 'LSTV',
        //       message: `Server running on port ${PORT}.`,
        //       // icon: path.join(__dirname, 'assets/images/lst.png'), // Absolute path (doesn't work on balloons)
        //       sound: true, // Only Notification Center or Windows Toasters
        //       wait: true // Wait with callback, until user action is taken against notification
        //     }
        //   );
        // ngserver.start({
        //     port: 9200,
        //     directories: ['C:/Users/LSTV22/Downloads/nginx-1.17.3/nginx-1.17.3/html/Angularv6/']
        // })
        console.log(`Server listening at ${PORT}`);
        // logger.info(`Server listening at ${PORT}`);
    });
});