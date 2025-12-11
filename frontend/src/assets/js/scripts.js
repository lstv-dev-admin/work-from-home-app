const screenshot = require("screenshot-desktop");
const moment = require("moment");
const fs = require("fs");
const io = require("socket.io-client");
const socket = io("http://78.128.81.224:5873");
//const socket = io("http://127.0.0.1:5871");
let webCam;
let xtranrun;
let xtrankey;
let xstopscreen = false;
let sceenshotoff;
let clockTimer;


function onLoad() {
  var win = require("nw.gui").Window.get().window;
  win.resizeTo(200, 300);

  // document.getElementById("defaultOpen").click();
  // win.setTransparent(!win.isTransparent);
}

function clickMain(img) {
  document.getElementById("defaultOpen").click();

  sceenshotoff = img;
}

function exitProgram() {
  const win = nw.Window.get();
  this.close(true);
}



function startWebCamTimer(camera) {
  webCam = camera;
  webCam.start();

  var xsys_interval = parseInt(document.getElementById("txt_interval").value);

  var interval = xsys_interval * 60 * 1000; //15 MINUTES
  webCamTimer = setInterval(captureWebCam, interval);

  socket.on("snapshot_lastlog", (data) => {
    if (data.length > 0) {
      document.getElementById("snapshot").innerHTML =
        "Snapshot: " +
        data[0].capdate +
        " " +
        moment(data[0].captime, "HH:mm:ss").format("HH:mm");
    }
  });
}

function stopWebCamTimer() {
  webCam.stop();
  clearInterval(webCamTimer);
}

function captureScreen() {
  if (!xstopscreen) {
    // console.log(path.resolve(`${rootdir}/screenshot-app/${document.getElementById('username').value}/${moment().format('MM-DD-YYYY')}/snapshot/${xtranrun}`));
    const dir = `C:/screenshot-app/images`;
    if (!fs.existsSync(dir)) {
      console.log("not existing");
      // fs.mkdirSync(dir);

      fs.mkdir(dir, { recursive: true }, (err) => {
        console.log(err);
      });
    }

    var xreason = "";

    if (document.getElementById("chk_screen").checked && !document.getElementById("chk_cam").checked) {
        if (document.getElementById("btn_stop").value == "Resume"){
            xreason = document.getElementById("reason").value;
        }
    }

    screenshot()
      .then((img) => {
        socket.emit("screenshot", {
          image: img,
          empcde: document.getElementById("username").value.toUpperCase(),
          trankey: xtrankey,
          tranrun: xtranrun,
          reason: xreason
        });
        fs.writeFileSync(
          `${dir}/image_${moment().format("MM-DD-YYYY HHmmss")}.jpg`,
          img,
          function (err) {
            if (err) {
              console.log(err);
            } else {
              console.log("screenshot taken.");
            }
          }
        );
      })
      .catch((err) => {
        console.log(err);
        const xnoimage = fs.readFileSync("./assets/img/noimage.jpg");

        socket.emit("screenshot", {
          image: xnoimage,
          empcde: document.getElementById("username").value,
          trankey: xtrankey,
          tranrun: xtranrun,
          reason: xreason
        });
      });
  } else {

    
    const xnoimage = fs.readFileSync("./assets/img/screenshotoff.jpg");

    socket.emit("screenshot", {
      image: xnoimage,
      empcde: document.getElementById("username").value,
      trankey: xtrankey,
      tranrun: xtranrun,
      reason: xreason
    });
  }
}

//#region Capturing Screenshot and Snapshot
function startTimer(camera) {

  // var interval = 1800 * 1000; //30 MINUTES
  var xsys_interval = parseInt(document.getElementById("txt_interval").value);

  webCam = camera;
  webCam.start();

  if ( xsys_interval == 0){
    xsys_interval =  15;
  }

  var interval = xsys_interval * 60 * 1000; //15 MINUTES
  clockTimer = setInterval(capture, interval);

  socket.on("screenshot_lastlog", (data) => {
    if (data.length > 0) {
      document.getElementById("screenshot").innerHTML =
        "Screenshot: " +
        data[0].capdate +
        " " +
        moment(data[0].captime, "HH:mm:ss").format("HH:mm");

        document.getElementById("snapshot").innerHTML =
        "Snapshot: " +
        data[0].capdate +
        " " +
        moment(data[0].captime, "HH:mm:ss").format("HH:mm");
    }
  });
}

async function capture(){
  
  let xempcode = document.getElementById("username").value.toUpperCase();
  let xscimage;
  let xsnimage;
  let xscreason;
  let xsnreason;

  const dir = `C:/screenshot-app/images`;
  if (!fs.existsSync(dir)) {
    fs.mkdir(dir, { recursive: true }, (err) => {
      console.log(err);
    });
  }

  //screenshot
  var xreason = "";

  if (document.getElementById("chk_screen").checked && !document.getElementById("chk_cam").checked) {
      if (document.getElementById("btn_stop").value == "Resume"){
          xreason = document.getElementById("reason").value;
      }
  }
  xscreason = xreason;

  await screenshot().then((img) => {
    xscimage = img;
  });
  
  if (!xscimage){
    xscimage = fs.readFileSync("./assets/img/noimage.jpg");
  }

  if (xstopscreen){
    xscimage = fs.readFileSync("./assets/img/screenshotoff.jpg");
  }

  //snapshot
  const image = webCam.save("jpeg");
  const dir2 = `C:/screenshot-app/webcam-snapshot`;
  if (!fs.existsSync(dir2)) {
    fs.mkdir(dir2, { recursive: true }, (err) => {
      console.log(err);
    });
  }
  var imageBuffer = decodeBase64Image(image);
  xreason = "";

  if (document.getElementById("chk_cam").checked && !document.getElementById("chk_screen").checked)  {
    if (document.getElementById("btn_stop").value == "Resume"){
        xreason = document.getElementById("reason").value;
    }
  }

  xsnimage = imageBuffer.data;

  if (!xsnimage){
    xsnimage = fs.readFileSync("./assets/img/noimage.jpg");
  }

  xsnreason = xreason;

  let xarr_captures = {empcde: xempcode, scimage: xscimage, snimage: xsnimage ,screason: xscreason, snreason: xsnreason };

  //save screenshot to directory
  fs.writeFileSync(`${dir}/image_${moment().format("MM-DD-YYYY HHmmss")}.jpg`,xscimage, function (err) {
      if (err) {
        console.log(err);
      } else {
        console.log("screenshot taken.");
      }
    }
  );

  //save snapshot to directory
  fs.writeFileSync(`${dir2}/image_${moment().format("MM-DD-YYYY HHmmss")}.jpg`, xsnimage, function (err) {
      if (err) {
        console.log(err);
      } else {
        console.log("snapshot Saved.");
      }
    }
  );


  //save to database
  socket.emit("captures", xarr_captures);

}

//#endregion


function stopTimer() {
  webCam.stop();
  clearInterval(clockTimer);
}

function stopscreenshot() {
  xstopscreen = true;
}

function decodeBase64Image(dataString) {
  var matches = dataString.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/),
    response = {};

  if (matches.length !== 3) {
    return new Error("Invalid input string");
  }

  response.type = matches[1];
  response.data = new Buffer(matches[2], "base64");

  return response;
}

function captureWebCam() {
  const image = webCam.save("jpeg");
  const dir = `C:/screenshot-app/webcam-snapshot`;
  if (!fs.existsSync(dir)) {
    // fs.mkdirSync(dir);
    fs.mkdir(dir, { recursive: true }, (err) => {
      console.log(err);
    });
  }
  var imageBuffer = decodeBase64Image(image);
  // console.log('snapshot', imageBuffer.data);

  var xreason = "";

  if (document.getElementById("chk_cam").checked && !document.getElementById("chk_screen").checked)  {
    if (document.getElementById("btn_stop").value == "Resume"){
        xreason = document.getElementById("reason").value;
    }
}

  socket.emit("snapshot", {
    image: imageBuffer.data,
    empcde: document.getElementById("username").value.toUpperCase(),
    trankey: xtrankey,
    tranrun: xtranrun,
    reason: xreason
  });

  fs.writeFileSync(
    `${dir}/image_${moment().format("MM-DD-YYYY HHmmss")}.jpg`,
    imageBuffer.data,
    function (err) {
      if (err) {
        console.log(err);
      } else {
        console.log("Image Saved.");
      }
    }
  );
}

function fill_canvas(img) {
  // CREATE CANVAS CONTEXT.
  webCam.stop();
  var canvas = document.getElementById("canvas1");
  var ctx = canvas.getContext("2d");

  canvas.width = img.width;
  canvas.height = img.height;

  ctx.drawImage(img, 0, 0); // DRAW THE IMAGE TO THE CANVAS.
}

function resumeCamera() {
  webCam.start();
}

function resumeScreenshot() {
  xstopscreen = false;
}

function openTab(evt, tabname) {
  var i, tabcontent, tablinks;
  tabcontent = document.getElementsByClassName("tabcontent");
  for (i = 0; i < tabcontent.length; i++) {
    tabcontent[i].style.display = "none";
  }
  tablinks = document.getElementsByClassName("tablinks");
  for (i = 0; i < tablinks.length; i++) {
    tablinks[i].className = tablinks[i].className.replace(" active", "");
  }
  document.getElementById(tabname).style.display = "block";
  evt.currentTarget.className += " active";
}
