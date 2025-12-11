require("dotenv").config();
const env = process.env.ISPRODUCTION
  ? process.env.ISPRODUCTION == "true"
    ? true
    : false
  : true;
const config = require("../config/config.js")[
  env === "true" ? "production" : "development"
];
const express = require("express");
const router = express.Router();
const uploads = require("../config/multer.js");
const passport = require("passport");
const db = require("../models/index.js");
const jwt = require("jsonwebtoken");
const { JWT_SECRET, PASSWORDTYPE } = require("../config/config.js");
const { PWDTYPE } = require("../enums/pwd-enum.js");
const crypto = require("crypto");
const moment = require('moment-timezone');
moment.tz.setDefault("Asia/Manila");
const Sequelize = require("sequelize");
const {
  flash_dec,
  exportFile,
  importFile,
  getImportFile,
  lstv_func,
} = require("../controllers/_app.js");
const token_whitelist = {};
const fs = require("fs");

const applicationfile = require("../models").appsystem_users;
// USE DB
const useDB = (dbPath, database, file) => {
  const db = {};
  db[database] = new Sequelize(
    dbPath.database,
    dbPath.username,
    dbPath.password,
    dbPath
  );
  db[database].connectionManager.config.database = dbPath.database;
  db[database].connectionManager.config.username = dbPath.username;
  db[database].connectionManager.config.password = dbPath.password;
  db[database].connectionManager.config.host = dbPath.host;

  const model = db[database].import(`../models/${database}/${file}.js`);
  return model;
};

// Login
router.post("/lstvfunc", async (req, res) => {
  res.send(await lstv_func(req.body.action, req.body.data, req, res));
});
router.put("/lstvfunc", async (req, res) => {
  const resp = await lstv_func("seccde", req.body.data, req, res);
  if (resp) {
    const comcde = await lstv_func("decrypt", req.headers.comcde, req, res);
    const appcde = await lstv_func("decrypt", req.headers.appcde, req, res);
    const f1var = `expiry_date=${moment(resp.expiry_date, "MMDDYY").format(
      "YYYY-MM-DD"
    )}|limit1=${resp.limit1}|limit2=${resp.limit2}|serialno=${
      resp.serialno
    }|xcompanyno=${
      resp.xcompanyno
    }|xcompanyname=SAMPLE COMPANY|comcde=${comcde}|lastuse=${moment().format(
      "MM/DD/YYYY HH:MM:SS A"
    )}`;
    const encf1 = await lstv_func("encrypt", f1var);
    await db.lstv_dbsystem_company_progconf
      .update(
        {
          f1: encf1.ret,
        },
        {
          where: {
            appcde: appcde,
            $col: Sequelize.where(
              Sequelize.fn("lower", Sequelize.col("comcde")),
              Sequelize.fn("lower", comcde)
            ),
          },
        }
      )
      .then(() => {
        res.sendStatus(200);
      })
      .catch(() => {
        res.sendStatus(400);
      });
  }
});
router.get("/lstvfunc", async (req, res) => {
  if (req.headers.appcde) {
    var clientIP1 = req.connection.remoteAddress;
    var clientIP2 = req.client._peername.address;
    const comcde = await lstv_func("decrypt", req.headers.comcde);
    const appcde = await lstv_func("decrypt", req.headers.appcde);
    const company_progconf = await db.lstv_dbsystem_company_progconf.findAll({
      raw: true,
      where: {
        appcde: appcde,
        $col: Sequelize.where(
          Sequelize.fn("lower", Sequelize.col("comcde")),
          Sequelize.fn("lower", comcde)
        ),
      },
    });
    if (company_progconf[0]) {
      const f1_detail = await lstv_func(
        "decrypt",
        company_progconf[0].f1,
        req,
        res
      );
      return res.status(200).send({
        warn1: `${moment(f1_detail.expiry_date).format("MM")}-001-${moment(
          f1_detail.expiry_date
        ).format("DD")}-001-${moment(f1_detail.expiry_date).format("YY")}`,
        warn2: `${moment().format("MM")}${moment().format(
          "MM"
        )}-000-${moment().format("DD")}${moment().format(
          "DD"
        )}-000-${moment().format("YY")}${moment().format("YY")}`,
        serialno: f1_detail.serialno,
        compno: f1_detail.xcompanyno,
        ip: clientIP1.replace(/::ffff:/g, ""),
      });
    }
  } else {
    return res.sendStatus(400);
  }
});
router.post("/auth/logout", (req, res) => {
  if (req.headers.authorization) {
    jwt.verify(
      req.headers.authorization.split(" ")[1],
      JWT_SECRET,
      (err, decoded) => {
        const enc = crypto
          .createHash("sha1")
          .update(decoded.comcde + decoded.usrcde + decoded.usrlvl)
          .digest("hex");
        delete token_whitelist[enc];
        res.status(200).send({
          message: "Successfully Logout",
          token: req.headers.authorization,
        });
      }
    );
  }
});
router.post("/auth/login", async (req, res) => {
  switch (PASSWORDTYPE) {
    case PWDTYPE.BCRYPT:
      if (req.body && req.body.usrcde && req.body.usrpwd) {
        db.appsystem_users.findAndCountAll({
          where: {
            usrcde: req.body.usrcde,
          },
        });
        // .then(xres => {
        // const users = JSON.parse(JSON.stringify(xres.rows))[0];
        // bcrypt.compare(req.body.usrpwd, users.usrpwd)
        // .then(result => {
        //   if (result) {
        //     const token = jwt.sign({ usrcde: req.body.usrcde, usrname: users.usrname, usrtyp: users.usrtyp }, JWT_SECRET, { algorithm: 'HS256', expiresIn: '1d'});
        //     res.status(200).send({
        //       message: 'Successfully Login',
        //       token: token
        //     });
        //   } else {
        //     res.status(404).send({ message: 'Invalid username or password'});
        //   }
        // })
        // });
      } else {
        return res.status(400).send();
      }
      break;
    case PWDTYPE.SHA1:
      if (req.body && req.body.usrcde && req.body.usrpwd) {
        const shasum = crypto.createHash("sha1");
        let appsystem_users = db.ng_hrpaytkm_template_users;
        let appcdes = [];
        const appcdesStore = {
          expired: {},
          apps: {},
        };
        if (req.body.comcde) {
          // Get all data in lstv_dbsystem_company_progconf where comcde = comcde
          const company_progconf = await db.lstv_dbsystem_company_progconf.findAll(
            {
              raw: true,
              where: {
                $col: Sequelize.where(
                  Sequelize.fn("lower", Sequelize.col("comcde")),
                  Sequelize.fn("lower", req.body.comcde)
                ),
              },
            }
          );
          appcdes = company_progconf.map((e) => e.appcde);
          for (let i = 0; i < appcdes.length; i++) {
            const appcde = company_progconf.filter(
              (e) => e.appcde === appcdes[i]
            );
            if (appcde) {
              const f1 = await lstv_func("decrypt", appcde[0].f1, req, res);
              if (f1) {
                const isExpired = moment(f1.expiry_date, "YYYY-MM-DD").isBefore(
                  moment().format("YYYY-MM-DD")
                );
                // if (isExpired && appcde !== 'APPSYSTEM') {
                //   if (env) {
                //     return res.status(402).send({ message: 'Security code expired.'});
                //   }
                // }
                const data = await lstv_func(
                  "encrypt",
                  appcdes[i],
                  req,
                  res
                ).then((e) => e.ret);
                appcdesStore.apps[appcdes[i]] = data;
                if (isExpired) {
                  appcdesStore.expired[appcdes[i]] = data;
                }
              }
            }
          }
          // Get lstv_dbsystem_company_progconf where comcde = appsystem to get program.
          const company_progconf2 = company_progconf.filter(
            (e) => e.appcde === "APPSYSTEM"
          );
          if (!company_progconf2[0]) {
            return res.status(404).send({ message: "Invalid company code." });
          }
          // const f1 = await lstv_func('decrypt', company_progconf2[0].f1, req, res);
          // const isExpired = moment(f1.expiry_date, 'YYYY-MM-DD').isBefore(moment().format('YYYY-MM-DD'));
          // if (isExpired) {
          //   if (env) {
          //     return res.status(402).send({ message: 'Security code expired.'});
          //   }
          // }
          const fcon = await lstv_func(
            "decrypt",
            company_progconf2[0].fcon,
            req,
            res
          );
          const fcon_revised = {
            host: fcon.host,
            username: fcon.user,
            password: fcon.pass,
            database: fcon.dbname,
          };
          let database = config.databases.ng_hrpaytkm_template;
          const dbPathFiltered = {
            ...database,
            ...fcon_revised,
          };
          db[database.name].connectionManager.config.database =
            dbPathFiltered.database;
          db[database.name].connectionManager.config.username =
            dbPathFiltered.username;
          db[database.name].connectionManager.config.password =
            dbPathFiltered.password;
          db[database.name].connectionManager.config.host = dbPathFiltered.host;
          appsystem_users = db[database.name].models["users"];
          // appsystem_users = useDB(dbPathFiltered, database.name, 'users');
        }
        appsystem_users
          .findAndCountAll({
            where: {
              usrcde: req.body.usrcde,
              usrpwd: shasum.update(req.body.usrpwd).digest("hex"),
            },
          })
          .catch((err) => {
            if (env) {
              res.status(412);
            } else {
              res.status(412).send(err);
            }
          })
          .then(async (e) => {
            if (e && e.count > 0) {
              const users = JSON.parse(JSON.stringify(e.rows))[0];
              const comcde = await lstv_func(
                "encrypt",
                req.body.comcde,
                req,
                res
              );
              const token = jwt.sign(
                req.body.comcde
                  ? {
                      comcde: comcde.ret,
                      usrcde: req.body.usrcde,
                      usrlvl: users.usrlvl,
                      appcde: appcdesStore,
                    }
                  : {
                      usrcde: req.body.usrcde,
                      usrlvl: users.usrlvl,
                      appcde: appcdesStore,
                    },
                JWT_SECRET,
                { algorithm: "HS256", expiresIn: "1d" }
              );
              const enc = crypto
                .createHash("sha1")
                .update(
                  req.body.comcde
                    ? req.body.comcde + req.body.usrcde + users.usrlvl
                    : req.body.usrcde + users.usrlvl
                )
                .digest("hex");
              token_whitelist[enc] = token;
              res.status(200).send({
                message: "Successfully Login",
                token: token,
              });
            } else {
              res.status(404).send({ message: "Invalid username or password" });
            }
          });
      } else {
        return res.status(400).send();
      }
      break;
  }
});

// Upload Files
router.post("/uploads", uploads.single("file"), (req, res) => {
  res.send({ message: "Uploaded successfully!" });
});

// Download Files
router.post(
  "/downloads",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    res.download("uploads/3db76a65f45104279f245e320336f98ede");
  }
);

router.get("/utility/export", exportFile);

router.get("/getemployee", async (req, res) => {
  db.screenshotapp_employeefile
    .findAll({
      raw: true,
      where: req.query,
    })
    .then((employee) => {
      res.send(employee);
    });
});

router.get("/getuser", async (req, res) => {
  db.screenshotapp_userfile
    .findAll({
      raw: true,
      where: req.query,
    })
    .then((user) => {
      res.send(user);
    });
});

router.get("/getsyspar", async (req, res) => {
  db.screenshotapp_syspar
    .findAll({
      raw: true
    })
    .then((syspar) => {
      res.send(syspar);
    });
});

router.put("/updateparams", async (req, res) => {

  let xlist_tablepar = await db.screenshotapp_tablepar.findAll({
    where: {
      gridorder: req.body.id,
      usrcde: req.body.usrcde
    },
  });
  xlist_tablepar = JSON.stringify(xlist_tablepar, null, 2);
  xlist_tablepar = JSON.parse(xlist_tablepar);

  if (xlist_tablepar.length > 0) {
    db.screenshotapp_tablepar
      .findAll({
        where: {
          gridorder: req.body.id,
        },
      })
      .then((par) => {
        db.screenshotapp_tablepar
          .update(
            {
              empcde: req.body.emp,
            },
            {
              where: {
                gridorder: req.body.id,
                usrcde: req.body.usrcde
              },
            }
          )
          .then(() => res.status(200).json(par))
          .catch((error) => res.status(400).send(error));
      });
  } else {
    await db.screenshotapp_tablepar
      .create({
        empcde: req.body.emp,
        gridorder: req.body.id,
      })
      .then(() => {
        res
          .status(201)
          .json({
            message: `Handling ${req.method} request to ${req.originalUrl}`,
          });
      });
  }
  // db.screenshotapp_tablepar.findAll({
  //   where: {
  //     gridorder: req.body.id
  //   }
  // }).then(par =>{
  //   db.screenshotapp_tablepar
  //             .update({
  //               empcde: req.body.emp,

  //             }, {
  //               where: {
  //                 gridorder: req.body.id
  //               }
  //             })
  //             .then(() => res.status(200).json(par))
  //             .catch((error) => res.status(400).send(error));
  // })
});

router.get("/getlogimage", async (req, res) => {
  const { QueryTypes } = require("sequelize");
  const db = config.databases.screenshotapp.database;
  const un = config.databases.screenshotapp.username;
  const pw = config.databases.screenshotapp.password;
  const path = require("path");

  const seq = new Sequelize(db, un, pw, {
    host: config.databases.screenshotapp.host,
    dialect: "mysql",
  });

  const xsel_capturefile = await seq.query(
    `SELECT * from capturefile sc WHERE empcde = '${req.query.empcde}' AND scimagename = '${req.query.dt_img}' AND snimagename = '${req.query.wc_img}'`,
    { type: QueryTypes.SELECT }
  );


  let ximg_desktop;
  let ximg_webcam;
  if (xsel_capturefile.length > 0) {
    let xdesktop_path = path.join(
      xsel_capturefile[0].scdirectoryname,
      xsel_capturefile[0].scimagename
    );
    ximg_desktop = fs.readFileSync(xdesktop_path, { encoding: "base64" });

    let xwebcam_path = path.join(
      xsel_capturefile[0].sndirectoryname,
      xsel_capturefile[0].snimagename
    );
    ximg_webcam = fs.readFileSync(xwebcam_path, { encoding: "base64" });

  }

  return res.json({ ximg_webcam, ximg_desktop });
});

router.get("/xgetdailylog/items", async (req, res) => {
  const { QueryTypes } = require("sequelize");
  const db = config.databases.screenshotapp.database;
  const un = config.databases.screenshotapp.username;
  const pw = config.databases.screenshotapp.password;
  const path = require("path");

  const seq = new Sequelize(db, un, pw, {
    host: config.databases.screenshotapp.host,
    dialect: "mysql",
  });

  let xarr = [];

  // const users = await seq.query("SELECT emp.empcde , sc.imagename AS 'desktop', sn.imagename AS 'webcam' FROM employeefile emp INNER JOIN ( SELECT sf.empcde, sf.date, sf.time, sf.imagename FROM screenshotfile sf INNER JOIN (SELECT empcde, MAX(TIME) AS MaxDate FROM screenshotfile WHERE screenshotfile.date = CURDATE() GROUP BY empcde) sf2 ON sf.empcde = sf2.empcde AND sf.time = sf2.MaxDate) sc ON emp.empcde = sc.empcde INNER JOIN (SELECT sf.empcde, sf.date, sf.time, sf.imagename FROM snapshotfile sf INNER JOIN (SELECT empcde, MAX(TIME) AS MaxDate FROM snapshotfile WHERE snapshotfile.date = CURDATE() GROUP BY empcde) sf2 ON sf.empcde = sf2.empcde AND sf.time = sf2.MaxDate) sn ON emp.empcde = sn.empcde", { type: QueryTypes.SELECT });
  // const users = await seq.query("SELECT emp.empcde , sc.imagename AS 'desktop', sn.imagename AS 'webcam' FROM employeefile emp INNER JOIN ( SELECT empcde, date, time, imagename FROM screenshotfile  where screenshotfile.date = CURDATE()) sc ON emp.empcde = sc.empcde INNER JOIN (SELECT empcde, date, time, imagename FROM snapshotfile  where snapshotfile.date = CURDATE()) sn ON emp.empcde = sn.empcde", { type: QueryTypes.SELECT });
  let xlist_screenshotfile;
  let xlist_snapshotfile;
  let xlist_tranrun;
  let xlist_emp;

  if (req.query.filter === "yes") {
    let xfilteremp =
      req.query.empcde === "all"
        ? ""
        : " AND empcde = '" + req.query.empcde + "'";
    let xfilter =
      " date >= '" +
      req.query.datefrom +
      "' AND date <= '" +
      req.query.dateto +
      "'" +
      xfilteremp;

    xlist_screenshotfile = await seq.query(
      "SELECT * from screenshotfile sc WHERE " +
        xfilter +
        " ORDER BY sc.empcde,sc.date,sc.time",
      { type: QueryTypes.SELECT }
    );
    xlist_snapshotfile = await seq.query(
      "SELECT * from snapshotfile sc WHERE " +
        xfilter +
        " ORDER BY sc.empcde,sc.date,sc.time",
      { type: QueryTypes.SELECT }
    );

    // xlist_tranrun = await seq.query("SELECT date,tranrun from snapshotfile WHERE "+xfilter+"  GROUP BY date,tranrun UNION SELECT date,tranrun from screenshotfile WHERE "+xfilter+"  GROUP BY date,tranrun ORDER BY date,tranrun", { type: QueryTypes.SELECT });
    // xlist_emp = await seq.query("SELECT empcde from snapshotfile WHERE "+xfilter+" GROUP BY empcde UNION SELECT empcde from screenshotfile WHERE "+xfilter+"  GROUP BY empcde", { type: QueryTypes.SELECT });
  } else {
    xlist_screenshotfile = await seq.query(
      "SELECT * from screenshotfile sc WHERE sc.date = CURDATE() ORDER BY sc.time DESC,sc.empcde",
      { type: QueryTypes.SELECT }
    );
    xlist_snapshotfile = await seq.query(
      "SELECT * from snapshotfile sc WHERE sc.date = CURDATE() ORDER BY sc.time DESC,sc.empcde",
      { type: QueryTypes.SELECT }
    );

    // xlist_tranrun = await seq.query("SELECT date,tranrun from snapshotfile WHERE date = CURDATE() GROUP BY date,tranrun UNION SELECT date,tranrun from screenshotfile WHERE date = CURDATE()  GROUP BY date,tranrun ORDER BY date,tranrun", { type: QueryTypes.SELECT });
    // xlist_emp = await seq.query("SELECT empcde from snapshotfile WHERE date = CURDATE() GROUP BY empcde UNION SELECT empcde from screenshotfile WHERE date = CURDATE()  GROUP BY empcde", { type: QueryTypes.SELECT });
  }

  let xtrue = false;
  if (xlist_snapshotfile.length > xlist_screenshotfile.length) {
    xtrue = true;
  }
  
  if (xtrue) {
    for (let i = 0; i < xlist_snapshotfile.length; i++) {
      const xempcode = xlist_snapshotfile[i].empcde;
      const xwebcam = xlist_snapshotfile[i].imagename;
      const xdate = xlist_snapshotfile[i].date;

      var xins_screenshot = xlist_screenshotfile.filter(xtmp => xtmp.trankey == xlist_snapshotfile[i].trankey);

      let xdesktop =  "";
      
      if (xins_screenshot.length > 0){
        xdesktop = xins_screenshot[0].imagename;
      }
      else{
        xdesktop = "";
      }

      xarr.push({
        empcde: xempcode,
        desktop: xdesktop,
        webcam: xwebcam,
        date: xdate,
        img_desktop: "",
        img_webcam: "",
      });
    }
  }
  else{
    for (let i = 0; i < xlist_screenshotfile.length; i++) {
      const xempcode = xlist_screenshotfile[i].empcde;
      const xdesktop = xlist_screenshotfile[i].imagename;
      const xdate = xlist_screenshotfile[i].date;
      

      var xins_snapshot = xlist_snapshotfile.filter(xtmp => xtmp.trankey == xlist_screenshotfile[i].trankey)

      let xwebcam =  "";
      
      if (xins_snapshot.length > 0){
        xwebcam = xins_snapshot[0].imagename;
      }
      else{
        xwebcam = "";
      }

      xarr.push({
        empcde: xempcode,
        desktop: xdesktop,
        webcam: xwebcam,
        date: xdate,
        img_desktop: "",
        img_webcam: "",
      });
    }
  }

  // for(let i = 0; i < xcount; i++){
  //   const xempcode = xlist_screenshotfile[i] ? xlist_screenshotfile[i].empcde : xlist_snapshotfile[i].empcde;
  //   const xdesktop = xlist_screenshotfile[i] ? xlist_screenshotfile[i].imagename : "";
  //   const xwebcam = xlist_snapshotfile[i] ? xlist_snapshotfile[i].imagename : "";
  //   const xdate = xlist_screenshotfile[i] ? xlist_screenshotfile[i].date : xlist_snapshotfile[i].date;

  //   // let xdesktop_path = path.join(xlist_screenshotfile[i].directoryname, xlist_screenshotfile[i].imagename) ;
  //   // let ximg_desktop = fs.readFileSync(xdesktop_path, { encoding: 'base64'});

  //   // let xwebcam_path = path.join(xlist_snapshotfile[i].directoryname, xlist_snapshotfile[i].imagename) ;
  //   // let ximg_webcam = fs.readFileSync(xwebcam_path, { encoding: 'base64'});

  //   xarr.push({empcde: xempcode, desktop: xdesktop, webcam: xwebcam, date: xdate, img_desktop: "", img_webcam: ""})
  // }


  const paginate = require("jw-paginate");
  const page = parseInt(req.query.page) || 1;
  const pageSize = 15;
  const pager = paginate(xarr.length, page, pageSize);
  const pageOfItems = xarr.slice(pager.startIndex, pager.endIndex + 1);


  return res.json({ pager, pageOfItems });
});

router.get("/getdailylog/items", async (req, res) => {
  const { QueryTypes } = require("sequelize");
  const db = config.databases.screenshotapp.database;
  const un = config.databases.screenshotapp.username;
  const pw = config.databases.screenshotapp.password;
  const path = require("path");

  const seq = new Sequelize(db, un, pw, {
    host: config.databases.screenshotapp.host,
    dialect: "mysql",
  });

  let xarr = [];

  // const users = await seq.query("SELECT emp.empcde , sc.imagename AS 'desktop', sn.imagename AS 'webcam' FROM employeefile emp INNER JOIN ( SELECT sf.empcde, sf.date, sf.time, sf.imagename FROM screenshotfile sf INNER JOIN (SELECT empcde, MAX(TIME) AS MaxDate FROM screenshotfile WHERE screenshotfile.date = CURDATE() GROUP BY empcde) sf2 ON sf.empcde = sf2.empcde AND sf.time = sf2.MaxDate) sc ON emp.empcde = sc.empcde INNER JOIN (SELECT sf.empcde, sf.date, sf.time, sf.imagename FROM snapshotfile sf INNER JOIN (SELECT empcde, MAX(TIME) AS MaxDate FROM snapshotfile WHERE snapshotfile.date = CURDATE() GROUP BY empcde) sf2 ON sf.empcde = sf2.empcde AND sf.time = sf2.MaxDate) sn ON emp.empcde = sn.empcde", { type: QueryTypes.SELECT });
  // const users = await seq.query("SELECT emp.empcde , sc.imagename AS 'desktop', sn.imagename AS 'webcam' FROM employeefile emp INNER JOIN ( SELECT empcde, date, time, imagename FROM screenshotfile  where screenshotfile.date = CURDATE()) sc ON emp.empcde = sc.empcde INNER JOIN (SELECT empcde, date, time, imagename FROM snapshotfile  where snapshotfile.date = CURDATE()) sn ON emp.empcde = sn.empcde", { type: QueryTypes.SELECT });
  let xlist_screenshotfile;
  let xlist_snapshotfile;
  let xlist_tranrun;
  let xlist_emp;

  if (req.query.filter === "yes") {
    let xfilteremp =
      req.query.empcde === "all"
        ? ""
        : " AND empcde = '" + req.query.empcde + "'";
    let xfilter =
      " capdate >= '" +
      req.query.datefrom +
      "' AND capdate <= '" +
      req.query.dateto +
      "'" +
      xfilteremp;

    xlist_capturefile = await seq.query(
      "SELECT * from capturefile sc WHERE " +
        xfilter +
        " ORDER BY sc.capdate,sc.captime, sc.empcde",
      { type: QueryTypes.SELECT }
    );

    // xlist_tranrun = await seq.query("SELECT date,tranrun from snapshotfile WHERE "+xfilter+"  GROUP BY date,tranrun UNION SELECT date,tranrun from screenshotfile WHERE "+xfilter+"  GROUP BY date,tranrun ORDER BY date,tranrun", { type: QueryTypes.SELECT });
    // xlist_emp = await seq.query("SELECT empcde from snapshotfile WHERE "+xfilter+" GROUP BY empcde UNION SELECT empcde from screenshotfile WHERE "+xfilter+"  GROUP BY empcde", { type: QueryTypes.SELECT });
  } else {
    xlist_capturefile = await seq.query(
      "SELECT * from capturefile sc WHERE sc.capdate = CURDATE() ORDER BY sc.captime DESC,sc.empcde",
      { type: QueryTypes.SELECT }
    );

    // xlist_tranrun = await seq.query("SELECT date,tranrun from snapshotfile WHERE date = CURDATE() GROUP BY date,tranrun UNION SELECT date,tranrun from screenshotfile WHERE date = CURDATE()  GROUP BY date,tranrun ORDER BY date,tranrun", { type: QueryTypes.SELECT });
    // xlist_emp = await seq.query("SELECT empcde from snapshotfile WHERE date = CURDATE() GROUP BY empcde UNION SELECT empcde from screenshotfile WHERE date = CURDATE()  GROUP BY empcde", { type: QueryTypes.SELECT });
  }

 

  for (let i = 0; i < xlist_capturefile.length; i++) {
    const xempcode = xlist_capturefile[i].empcde;
    const xdesktop = xlist_capturefile[i].scimagename;
    const xdate = xlist_capturefile[i].capdate;
    const xwebcam = xlist_capturefile[i].snimagename;

    xarr.push({
      empcde: xempcode,
      desktop: xdesktop,
      webcam: xwebcam,
      date: xdate,
      img_desktop: "",
      img_webcam: "",
    });
  }

  const paginate = require("jw-paginate");
  const page = parseInt(req.query.page) || 1;
  const pageSize = 15;
  const pager = paginate(xarr.length, page, pageSize);
  const pageOfItems = xarr.slice(pager.startIndex, pager.endIndex + 1);


  return res.json({ pager, pageOfItems });
});

router.get("/getdailylog_summarized/items", async (req, res) => {
  const { QueryTypes } = require("sequelize");
  const db = config.databases.screenshotapp.database;
  const un = config.databases.screenshotapp.username;
  const pw = config.databases.screenshotapp.password;
  const path = require("path");

  const seq = new Sequelize(db, un, pw, {
    host: config.databases.screenshotapp.host,
    dialect: "mysql",
  });

  let xlist_summarized;

  let xfilteremp =
    req.query.empcde === "all"
      ? ""
      : " AND empcde = '" + req.query.empcde + "'";
  let xfilter =
    " date >= '" +
    req.query.datefrom +
    "' AND date <= '" +
    req.query.dateto +
    "'" +
    xfilteremp;

    let xfilter2 =
    " capdate >= '" +
    req.query.datefrom +
    "' AND capdate <= '" +
    req.query.dateto +
    "'" +
    xfilteremp;

  xlist_summarized = await seq.query(
    "SELECT sc.empcde, sc.capdate AS 'date', sc.empcount AS 'dt_count', sc.empcount * 2 AS 'total', sc.empcount AS 'sn_count' , sc.captime AS 'log_time', dt.time AS 'in_time', dt.timeout AS 'out_time' FROM  	" +
    "(SELECT empcde, capdate, MIN(captime) AS 'captime', COUNT(empcde) AS 'empcount' FROM capturefile WHERE  " + xfilter2 +
    " GROUP BY empcde, capdate ORDER BY empcde, capdate ) sc LEFT JOIN  	" +
    "(SELECT empcde, DATE, MIN(TIME) AS 'time', MAX(TIME) AS 'timeout' FROM daytran WHERE "+xfilter+" GROUP BY empcde, date) " +
    "dt ON sc.empcde =  dt.empcde AND sc.capdate = dt.date",
      { type: QueryTypes.SELECT }
    );



  const paginate = require("jw-paginate");
  const page = parseInt(req.query.page) || 1;
  const pageSize = 15;
  const pager = paginate(xlist_summarized.length, page, pageSize);
  const pageOfItems = xlist_summarized.slice(pager.startIndex, pager.endIndex + 1);

  return res.json({ pager, pageOfItems, xlist_summarized });
});

router.get("/xgetimages/items", async (req, res, next) => {
  // const xdata = fs.readFileSync('C:/Users/LST-DARYLL/Desktop/dahyun.jpg', { encoding: 'base64'});
  const path = require("path");

  let items = [];
  console.log(req.query);

  // const xlist_users = await seq.query("SELECT sf.empcde, sf.date, sf.time, sf.imagename as 'sc_img', sf.directoryname as 'sc_dir', t1.imagename as 'sn_img', t1.directoryname as 'sn_dir' FROM screenshotfile sf INNER JOIN (SELECT empcde, MAX(TIME) AS MaxDate FROM screenshotfile WHERE screenshotfile.date = CURDATE() GROUP BY empcde) sf2 ON sf.empcde = sf2.empcde AND sf.time = sf2.MaxDate LEFT JOIN ( SELECT sf.empcde, sf.date, sf.time, sf.imagename, sf.directoryname FROM snapshotfile sf  INNER JOIN (SELECT empcde, MAX(TIME) AS MaxDate FROM snapshotfile WHERE snapshotfile.date = CURDATE() GROUP BY empcde) sf2  ON sf.empcde = sf2.empcde AND sf.time = sf2.MaxDate) t1 ON sf.empcde = t1.empcde", { type: QueryTypes.SELECT });
  if (req.query.single === "true") {
    const xempcode = req.query.emp;
    const xgridnum = req.query.grid;
    let xlist_screenshotfile = await db.screenshotapp_screenshotfile.findAll({
      limit: 1,
      where: {
        empcde: xempcode,
        date: moment().format("YYYY-MM-DD"),
      },
      order: [["time", "DESC"]],
    });

    let xlist_snapshotfile = await db.screenshotapp_snapshotfile.findAll({
      limit: 1,
      where: {
        empcde: xempcode,
        date: moment().format("YYYY-MM-DD"),
      },
      order: [["time", "DESC"]],
    });
    let xlist_params = await db.screenshotapp_tablepar.findAll({
      limit: 1,
      where: {
        empcde: xempcode,
        gridorder: xgridnum,
      },
    });
    xlist_params = JSON.stringify(xlist_params, null, 2);
    xlist_params = JSON.parse(xlist_params);

    xlist_screenshotfile = JSON.stringify(xlist_screenshotfile, null, 2);
    xlist_screenshotfile = JSON.parse(xlist_screenshotfile);

    xlist_snapshotfile = JSON.stringify(xlist_snapshotfile, null, 2);
    xlist_snapshotfile = JSON.parse(xlist_snapshotfile);

    if (xlist_screenshotfile.length > 0 || xlist_snapshotfile.length > 0) {
      let xdesktop;
      let xwebcam;
      let ximg_desktop;
      let ximg_webcam;
      let xfetch_time;
      if (xlist_screenshotfile.length > 0) {
        xdesktop = path.join(
          xlist_screenshotfile[0].directoryname,
          xlist_screenshotfile[0].imagename
        );
        ximg_desktop = fs.readFileSync(xdesktop, { encoding: "base64" });
      }

      if (xlist_snapshotfile.length > 0) {
        xwebcam = path.join(
          xlist_snapshotfile[0].directoryname,
          xlist_snapshotfile[0].imagename
        );
        ximg_webcam = fs.readFileSync(xwebcam, { encoding: "base64" });
      }

      if (xlist_screenshotfile.length > 0) {
        xfetch_time = xlist_screenshotfile[0].time;
      } else if (xlist_snapshotfile.length > 0) {
        xfetch_time = xlist_snapshotfile[0].time;
      } else {
        xfetch_time = "";
      }

      items.push({
        fetch_time: xfetch_time,
        empcde: xempcode,
        desktop: xdesktop,
        webcam: xwebcam,
        img_desktop: ximg_desktop,
        img_webcam: ximg_webcam,
        gridorder: xlist_params[0].gridorder,
      });
    } else {
      items.push({
        fetch_time: "",
        empcde: xempcode,
        desktop: "",
        webcam: "",
        img_desktop: "",
        img_webcam: "",
        gridorder: xlist_params[0].gridorder,
      });
    }
  } else {
    if (req.query.setup === "manual") {

      let xlimit = parseInt(req.query.numofitems);

      let xlist_params = await db.screenshotapp_tablepar.findAll({
        limit: xlimit,
        where:{
          usrcde: req.query.usrcde
        },
        order: [["gridorder", "ASC"]],
      });
      xlist_params = JSON.stringify(xlist_params, null, 2);
      xlist_params = JSON.parse(xlist_params);

      for (let xorder = 0; xorder < xlist_params.length; xorder++) {
        const xempcode = xlist_params[xorder].empcde;

        let xlist_screenshotfile = await db.screenshotapp_screenshotfile.findAll(
          {
            limit: 1,
            where: {
              empcde: xempcode,
              date: moment().format("YYYY-MM-DD"),
            },
            order: [["time", "DESC"]],
          }
        );

        let xlist_snapshotfile = await db.screenshotapp_snapshotfile.findAll({
          limit: 1,
          where: {
            empcde: xempcode,
            date: moment().format("YYYY-MM-DD"),
          },
          order: [["time", "DESC"]],
        });

        xlist_screenshotfile = JSON.stringify(xlist_screenshotfile, null, 2);
        xlist_screenshotfile = JSON.parse(xlist_screenshotfile);

        xlist_snapshotfile = JSON.stringify(xlist_snapshotfile, null, 2);
        xlist_snapshotfile = JSON.parse(xlist_snapshotfile);

        if (xlist_screenshotfile.length > 0 || xlist_snapshotfile.length > 0) {
          let xdesktop;
          let xwebcam;
          let ximg_desktop;
          let ximg_webcam;
          let xfetch_time;
          if (xlist_screenshotfile.length > 0) {
            xdesktop = path.join(
              xlist_screenshotfile[0].directoryname,
              xlist_screenshotfile[0].imagename
            );
            ximg_desktop = fs.readFileSync(xdesktop, { encoding: "base64" });
          }

          if (xlist_snapshotfile.length > 0) {
            xwebcam = path.join(
              xlist_snapshotfile[0].directoryname,
              xlist_snapshotfile[0].imagename
            );
            ximg_webcam = fs.readFileSync(xwebcam, { encoding: "base64" });
          }

          if (xlist_screenshotfile.length > 0) {
            xfetch_time = xlist_screenshotfile[0].time;
          } else if (xlist_snapshotfile.length > 0) {
            xfetch_time = xlist_snapshotfile[0].time;
          } else {
            xfetch_time = "";
          }

          items.push({
            fetch_time: xfetch_time,
            empcde: xempcode,
            desktop: xdesktop,
            webcam: xwebcam,
            img_desktop: ximg_desktop,
            img_webcam: ximg_webcam,
            gridorder: xlist_params[xorder].gridorder,
          });
        } else {
          items.push({
            fetch_time: "",
            empcde: xempcode,
            desktop: "",
            webcam: "",
            img_desktop: "",
            img_webcam: "",
            gridorder: xlist_params[xorder].gridorder,
          });
        }
      }
    } else {
      const { QueryTypes } = require("sequelize");
      const db = config.databases.screenshotapp.database;
      const un = config.databases.screenshotapp.username;
      const pw = config.databases.screenshotapp.password;
      const path = require("path");

      const seq = new Sequelize(db, un, pw, {
        host: config.databases.screenshotapp.host,
        dialect: "mysql",
      });

      let xlimit = parseInt(req.query.numofitems);

      let xlist_screenshotfile = await seq.query(
        "SELECT * from screenshotfile sc WHERE sc.date = CURDATE() ORDER BY sc.time DESC,sc.empcde LIMIT " +
          xlimit,
        { type: QueryTypes.SELECT }
      );
      let xlist_snapshotfile = await seq.query(
        "SELECT * from snapshotfile sc WHERE sc.date = CURDATE() ORDER BY sc.time DESC,sc.empcde LIMIT " +
          xlimit,
        { type: QueryTypes.SELECT }
      );

      let xcount = Math.max(
        xlist_screenshotfile.length,
        xlist_snapshotfile.length
      );

      for (let i = 0; i < xcount; i++) {
        const xempcode = xlist_screenshotfile[i]
          ? xlist_screenshotfile[i].empcde
          : xlist_snapshotfile[i].empcde;
        const xdesktop = xlist_screenshotfile[i]
          ? xlist_screenshotfile[i].imagename
          : "";
        const xwebcam = xlist_snapshotfile[i]
          ? xlist_snapshotfile[i].imagename
          : "";
        const xdate = xlist_screenshotfile[i]
          ? xlist_screenshotfile[i].date
          : xlist_snapshotfile[i].date;

        let xdesktop_path = path.join(
          xlist_screenshotfile[i].directoryname,
          xlist_screenshotfile[i].imagename
        );
        let ximg_desktop = fs.readFileSync(xdesktop_path, {
          encoding: "base64",
        });

        let xwebcam_path = path.join(
          xlist_snapshotfile[i].directoryname,
          xlist_snapshotfile[i].imagename
        );
        let ximg_webcam = fs.readFileSync(xwebcam_path, { encoding: "base64" });

        let xfetch_time = xlist_screenshotfile[i].time;

        items.push({
          fetch_time: xfetch_time,
          empcde: xempcode,
          desktop: xdesktop,
          webcam: xwebcam,
          img_desktop: ximg_desktop,
          img_webcam: ximg_webcam,
        });

        // xarr.push({empcde: xempcode, desktop: xdesktop, webcam: xwebcam, date: xdate, img_desktop: "", img_webcam: ""})
      }
    }
  }

  res.json({ items });
});

router.get("/getimages/items", async (req, res, next) => {
  // const xdata = fs.readFileSync('C:/Users/LST-DARYLL/Desktop/dahyun.jpg', { encoding: 'base64'});
  const path = require("path");

  let items = [];
  console.log(req.query);

  // const xlist_users = await seq.query("SELECT sf.empcde, sf.date, sf.time, sf.imagename as 'sc_img', sf.directoryname as 'sc_dir', t1.imagename as 'sn_img', t1.directoryname as 'sn_dir' FROM screenshotfile sf INNER JOIN (SELECT empcde, MAX(TIME) AS MaxDate FROM screenshotfile WHERE screenshotfile.date = CURDATE() GROUP BY empcde) sf2 ON sf.empcde = sf2.empcde AND sf.time = sf2.MaxDate LEFT JOIN ( SELECT sf.empcde, sf.date, sf.time, sf.imagename, sf.directoryname FROM snapshotfile sf  INNER JOIN (SELECT empcde, MAX(TIME) AS MaxDate FROM snapshotfile WHERE snapshotfile.date = CURDATE() GROUP BY empcde) sf2  ON sf.empcde = sf2.empcde AND sf.time = sf2.MaxDate) t1 ON sf.empcde = t1.empcde", { type: QueryTypes.SELECT });
  if (req.query.single === "true") {
    const xempcode = req.query.emp;
    const xgridnum = req.query.grid;
    let xlist_capturefile = await db.screenshotapp_capturefile.findAll({
      limit: 1,
      where: {
        empcde: xempcode,
        capdate: moment().format("YYYY-MM-DD"),
      },
      order: [["captime", "DESC"]],
    });

    let xlist_params = await db.screenshotapp_tablepar.findAll({
      limit: 1,
      where: {
        empcde: xempcode,
        gridorder: xgridnum,
      },
    });
    xlist_params = JSON.stringify(xlist_params, null, 2);
    xlist_params = JSON.parse(xlist_params);

    xlist_capturefile = JSON.stringify(xlist_capturefile, null, 2);
    xlist_capturefile = JSON.parse(xlist_capturefile);


    if (xlist_capturefile.length > 0) {
      let xdesktop;
      let xwebcam;
      let ximg_desktop;
      let ximg_webcam;
      let xfetch_time;

      xdesktop = path.join(
        xlist_capturefile[0].scdirectoryname,
        xlist_capturefile[0].scimagename
      );
      ximg_desktop = fs.readFileSync(xdesktop, { encoding: "base64" });

      xwebcam = path.join(
        xlist_capturefile[0].sndirectoryname,
        xlist_capturefile[0].snimagename
      );
      ximg_webcam = fs.readFileSync(xwebcam, { encoding: "base64" });

      xfetch_time = xlist_capturefile[0].captime;


      items.push({
        fetch_time: xfetch_time,
        empcde: xempcode,
        desktop: xdesktop,
        webcam: xwebcam,
        img_desktop: ximg_desktop,
        img_webcam: ximg_webcam,
        gridorder: xlist_params[0].gridorder,
      });
    } else {
      items.push({
        fetch_time: "",
        empcde: xempcode,
        desktop: "",
        webcam: "",
        img_desktop: "",
        img_webcam: "",
        gridorder: xlist_params[0].gridorder,
      });
    }
  } else {
    if (req.query.setup === "manual") {

      let xlimit = parseInt(req.query.numofitems);

      let xlist_params = await db.screenshotapp_tablepar.findAll({
        limit: xlimit,
        where:{
          usrcde: req.query.usrcde
        },
        order: [["gridorder", "ASC"]],
      });
      xlist_params = JSON.stringify(xlist_params, null, 2);
      xlist_params = JSON.parse(xlist_params);

      for (let xorder = 0; xorder < xlist_params.length; xorder++) {
        const xempcode = xlist_params[xorder].empcde;

        let xlist_capturefile = await db.screenshotapp_capturefile.findAll(
          {
            limit: 1,
            where: {
              empcde: xempcode,
              capdate: moment().format("YYYY-MM-DD"),
            },
            order: [["captime", "DESC"]],
          }
        );
        xlist_capturefile = JSON.stringify(xlist_capturefile, null, 2);
        xlist_capturefile = JSON.parse(xlist_capturefile);

        if (xlist_capturefile.length > 0) {
          let xdesktop;
          let xwebcam;
          let ximg_desktop;
          let ximg_webcam;
          let xfetch_time;

          xdesktop = path.join(
            xlist_capturefile[0].scdirectoryname,
            xlist_capturefile[0].scimagename
          );
          ximg_desktop = fs.readFileSync(xdesktop, { encoding: "base64" });
    
          xwebcam = path.join(
            xlist_capturefile[0].sndirectoryname,
            xlist_capturefile[0].snimagename
          );
          ximg_webcam = fs.readFileSync(xwebcam, { encoding: "base64" });
    
          xfetch_time = xlist_capturefile[0].captime;

          items.push({
            fetch_time: xfetch_time,
            empcde: xempcode,
            desktop: xdesktop,
            webcam: xwebcam,
            img_desktop: ximg_desktop,
            img_webcam: ximg_webcam,
            gridorder: xlist_params[xorder].gridorder,
          });
        } else {
          items.push({
            fetch_time: "",
            empcde: xempcode,
            desktop: "",
            webcam: "",
            img_desktop: "",
            img_webcam: "",
            gridorder: xlist_params[xorder].gridorder,
          });
        }
      }
    } else {
      const { QueryTypes } = require("sequelize");
      const db = config.databases.screenshotapp.database;
      const un = config.databases.screenshotapp.username;
      const pw = config.databases.screenshotapp.password;
      const path = require("path");

      const seq = new Sequelize(db, un, pw, {
        host: config.databases.screenshotapp.host,
        dialect: "mysql",
      });

      let xlimit = parseInt(req.query.numofitems);

      let xlist_capturefile = await seq.query(
        "SELECT * from capturefile sc WHERE sc.capdate = CURDATE() ORDER BY sc.captime DESC,sc.empcde LIMIT " +
          xlimit,
        { type: QueryTypes.SELECT }
      );

      let xcount = xlist_capturefile.length;

      for (let i = 0; i < xcount; i++) {
        const xempcode = xlist_capturefile[i].empcde;
        const xdesktop = xlist_capturefile[i].scimagename;
        const xwebcam = xlist_capturefile[i].snimagename;
        const xdate = xlist_capturefile[i].capdate;

        let xdesktop_path = path.join(
          xlist_capturefile[i].scdirectoryname,
          xlist_capturefile[i].scimagename
        );
        let ximg_desktop = fs.readFileSync(xdesktop_path, {
          encoding: "base64",
        });

        let xwebcam_path = path.join(
          xlist_capturefile[i].sndirectoryname,
          xlist_capturefile[i].snimagename
        );
        let ximg_webcam = fs.readFileSync(xwebcam_path, { encoding: "base64" });

        let xfetch_time = xlist_capturefile[i].captime;

        items.push({
          fetch_time: xfetch_time,
          empcde: xempcode,
          desktop: xdesktop,
          webcam: xwebcam,
          img_desktop: ximg_desktop,
          img_webcam: ximg_webcam,
        });

        // xarr.push({empcde: xempcode, desktop: xdesktop, webcam: xwebcam, date: xdate, img_desktop: "", img_webcam: ""})
      }
    }
  }

  res.json({ items });
});

router.post("/create", async function (req, res, next) {
  console.log(req.body);

  await db.screenshotapp_employeefile
    .create({
      empcde: req.body.empcde,
      imglocation: req.body.empcde,
    })
    .then((emp) => {
      // Send created Employee to client
      return res
        .status(201)
        .json({
          message: `Handling ${req.method} request to ${req.originalUrl}`,
        });
    })
    .catch((error) => res.status(400).send(error));
});

router.post("/createuser", async function (req, res, next) {
  console.log(req.body);

  var shasum = crypto.createHash("sha1");
  // shasum.update(req.body.usrpwd);
  // shasum.digest('hex');
  // console.log(shasum.update(req.body.usrpwd).digest('hex'));

  await db.screenshotapp_userfile
    .findAll({
      where: {
        usrcde: req.body.usrcde,
      },
    })
    .then((usr) => {
      console.log(usr);
      if (usr.length > 0) {
        return res.status(400).json({
          message: "User Already Exist",
        });
      }
    });

  for(let i=1; i<= 10; i++){
    
    await db.screenshotapp_tablepar
    .create({
      usrcde: req.body.usrcde,
      gridorder: i,
      empcde: "",
    });
  }
  await db.screenshotapp_userfile
    .create({
      usrcde: req.body.usrcde,
      usrpwd: shasum.update(req.body.usrpwd).digest("hex"),
      monitorsetup: req.body.monitorsetup,
    })
    .then((usr) => {
      // Send created Employee to client

      
      return res
        .status(201)
        .json({
          message: `Handling ${req.method} request to ${req.originalUrl}`,
        });
    })
    .catch((error) => res.status(400).send(error));


});

router.delete("/deleteemp", async function (req, res, next) {
  db.screenshotapp_employeefile
    .findAll({
      where: req.query,
    })
    .then((emp) => {
      if (!emp) {
        return res.status(404).json({
          message: "Employee Not Found",
        });
      }
      return db.screenshotapp_employeefile
        .destroy({
          where: req.query,
        })
        .then(() => res.status(200).json(emp))
        .catch((error) => res.status(400).send(error));
    })
    .catch((error) => res.status(400).send(error));
});

router.put("/updateemp", async function (req, res, next) {
  db.screenshotapp_employeefile
    .findAll({
      where: {
        empcde: req.body.prev_empcde,
      },
    })
    .then((par) => {
      db.screenshotapp_employeefile
        .update(
          {
            empcde: req.body.empcde,
          },
          {
            where: {
              empcde: req.body.prev_empcde,
            },
          }
        )
        .then(() => res.status(200).json(par))
        .catch((error) => res.status(400).send(error));
    });
});


router.put("/updatesyspar", async function (req, res, next) {
  db.screenshotapp_syspar
    .findAll({
      where: {
        recid: 1,
      },
    })
    .then((par) => {
      db.screenshotapp_syspar
        .update(
          {
            interval: req.body.interval,
          },
          {
            where: {
              recid: 1,
            },
          }
        )
        .then(() => res.status(200).json(par))
        .catch((error) => res.status(400).send(error));
    });
});

router.put("/updateuser", async function (req, res, next) {
  console.log(req.body);
  var xpassword;

  if (req.body.prev_usrpwd != req.body.usrpwd){
    xpassword = crypto
    .createHash("sha1")
    .update(req.body.usrpwd)
    .digest("hex");
  }
  else{
    xpassword = req.body.usrpwd;
  }

  db.screenshotapp_userfile.findAll({
    where: {
      usrcde: req.body.prev_usrcde
    }
  }).then((par) => {
    db.screenshotapp_userfile.update({
      usrcde: req.body.usrcde,
      usrpwd: xpassword,
      monitorsetup: req.body.monitoringsetup
    },{
      where: {usrcde: req.body.prev_usrcde}
    }).then(() => res.status(200).json(par))
      .catch((error) => res.status(400).send(error));
  })

  // db.screenshotapp_employeefile
  //   .findAll({
  //     where: {
  //       empcde: req.body.prev_empcde,
  //     },
  //   })
  //   .then((par) => {
  //     db.screenshotapp_employeefile
  //       .update(
  //         {
  //           empcde: req.body.empcde,
  //         },
  //         {
  //           where: {
  //             empcde: req.body.prev_empcde,
  //           },
  //         }
  //       )
  //       .then(() => res.status(200).json(par))
  //       .catch((error) => res.status(400).send(error));
  //   });
});

router.post("/adminlogin", async function (req, res, next) {
  var xpassword = crypto
    .createHash("sha1")
    .update(req.body.usrpwd)
    .digest("hex");

  await db.screenshotapp_userfile
    .findAll({
      where: {
        usrcde: req.body.usrcde,
        usrpwd: xpassword,
      },
    })
    .then((usr) => {
      if (usr.length > 0) {
        return res.status(200).json({
          message: "Successfully Login",
          userdata: usr[0],
        });
      } else {
        return res.status(400).json({
          message: "Login Failed",
        });
      }
    });
});

router.post("/logtime", async function (req, res, next) {
  const data = {
    ...req.body,
    ...{
      date: moment().format("YYYY-MM-DD"),
      time: moment().format("HH:mm:ss"),
    },
  };
  await db.screenshotapp_daytran.create(data).then(() => {
    return res
      .status(201)
      .json({
        message: `Handling ${req.method} request to ${req.originalUrl}`,
      });
  });
});

router.get("/checkemplog", (req, res) => {
  db.screenshotapp_daytran
    .findAll({
      raw: true,
      where: req.query,
    })
    .then((employee) => {
      res.send(employee);
    });
});
router.get("/validateuser", (req, res) => {
  db.screenshotapp_employeefile
    .findAll({
      where: req.query,
    })
    .then((employee) => {
      if (employee.length > 0) {
        res.send(employee);
      }
    });
});
router.get("/getempconfig", (req, res) => {
  db.screenshotapp_employeefile
    .findAll({
      raw: true,
      where: req.query,
    })
    .then((employee) => {
      res.send(employee);
    });
});
router.post("/import", uploads.single("file"), importFile);
router.get("/import", getImportFile);
module.exports = {
  router: router,
  useDB: useDB,
  token_whitelist: token_whitelist,
};
