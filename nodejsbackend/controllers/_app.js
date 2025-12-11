/* eslint-disable no-undef */
const winston = require('winston');
const { ENC_KEY, PASSWORDTYPE, BCRYPTSALT } = require('../config/config.js');
const { PWDTYPE } = require('../enums/pwd-enum.js');
const crypto = require('crypto');
const fs = require('fs');
const writtenNumber = require('written-number');
const converter = require('number-to-words');
const clear = require('clear');
const XLSX = require('xlsx');
// const bcrypt = require('bcrypt');
const moment = require('moment-timezone');
moment.tz.setDefault("Asia/Manila");
const axios = require('axios');
const db = require('../models/index.js');

const io = require('socket.io');
// var desktopIdle = require('desktop-idle');


var falsy = /^(?:f(?:alse)?|no?|0+)$/i;
Boolean.parse = function (val) {
  return !falsy.test(val) && !!val;
};

module.exports.saveCaptures = async (data) => {
  const path = require('path');
  const basedir = path.resolve('./screenshot/');
  let scimgname = `DT_${moment().format('MM-DD-YYYY HHmmss')}.jpg`;
  let snimgname = `WC_${moment().format('MM-DD-YYYY HHmmss')}.jpg`;
  const xdate = moment().format('YYYY-MM-DD');
  const xtime =  moment().format('HH:mm:ss');

  //save screenshot in directory
  if (!fs.existsSync(basedir)) {
    fs.mkdirSync(basedir);
  }

  const empdir = path.resolve(`${basedir}/${data.empcde}/`);
  if (!fs.existsSync(empdir)) {
    fs.mkdirSync(empdir);
  }

  const datedir = path.resolve(`${empdir}/${moment().format('MM-DD-YYYY')}`);
  if (!fs.existsSync(datedir)) {
    fs.mkdirSync(datedir);
  }

 
  fs.writeFileSync(`${datedir}/${scimgname}`, data.scimage, function (err) {
    if (err) {
      console.log(err)
    } else {
      console.log(`${datedir}/${scimgname}`);
    }
  });

  //save snapshots
  const snbasedir = path.resolve('./snapshots/')
  if (!fs.existsSync(snbasedir)) {
    fs.mkdirSync(snbasedir);
  }

  const snempdir = path.resolve(`${snbasedir}/${data.empcde}/`);
  if (!fs.existsSync(snempdir)) {
    fs.mkdirSync(snempdir);
  }

  const sndatedir = path.resolve(`${snempdir}/${moment().format('MM-DD-YYYY')}`);
  if (!fs.existsSync(sndatedir)) {
    fs.mkdirSync(sndatedir);
  }

  fs.writeFileSync(`${sndatedir}/${snimgname}`, data.snimage, function (err) {
    if (err) {
      console.log(err)
    } else {
      console.log(`${datedir}/${snimgname}`)
    }
  });


  //save to database
  const capturefile = {
    empcde: data.empcde,
    scimagename: scimgname,
    scdirectoryname: datedir,
    screason: data.screason,
    snimagename: snimgname,
    sndirectoryname: sndatedir,
    snreason: data.snreason,
    capdate: xdate,
    captime: xtime
  }

  await db.screenshotapp_capturefile.create(capturefile).then(() => {
    console.log('screenshot and snapshot saved');
  })

}
 
module.exports.saveScreenshot = async (data) => {
  // console.log(desktopIdle.getIdleTime())
  const path = require('path');
  const basedir = path.resolve('./screenshot/')
  if (!fs.existsSync(basedir)) {
    fs.mkdirSync(basedir);
  }

  const empdir = path.resolve(`${basedir}/${data.empcde}/`);
  if (!fs.existsSync(empdir)) {
    fs.mkdirSync(empdir);
  }

  const datedir = path.resolve(`${empdir}/${moment().format('MM-DD-YYYY')}`);
  if (!fs.existsSync(datedir)) {
    fs.mkdirSync(datedir);
  }

  fs.writeFileSync(`${datedir}/DT_${moment().format('MM-DD-YYYY HHmmss')}.jpg`, data.image, function (err) {
    if (err) {
      console.log(err)
    } else {
      console.log(`${datedir}/DT_${moment().format('MM-DD-YYYY HHmmss')}.jpg`)
    }
  })

  const screenshotfile = {
    empcde: data.empcde,
    directoryname: datedir,
    imagename: `DT_${moment().format('MM-DD-YYYY HHmmss')}.jpg`,
    date: moment().format('YYYY-MM-DD'),
    time: moment().format('HH:mm:ss'),
    trankey: data.trankey,
    tranrun: data.tranrun,
    reason: data.reason
  }

  await db.screenshotapp_screenshotfile.create(screenshotfile)
    .then(() => {
      console.log('screenshot saved');
      // return screenshotfile;
      // global.socket.emit('screenshot_lastlog' , screenshotfile)
      // return res.status(201).json({ message: `Handling ${req.method} request to ${req.originalUrl}` });
    })

}

module.exports.getSnapshot = async (data) =>{
  let xlist_snapshotfile =  await db.screenshotapp_snapshotfile.findAll({
    limit: 1,
    where : {
      empcde: data.empcde,
      trankey : data.trankey
    }
  })

  xlist_snapshotfile = JSON.stringify(xlist_snapshotfile, null, 2);
  xlist_snapshotfile = JSON.parse(xlist_snapshotfile);

  return xlist_snapshotfile;
}

module.exports.getScreenshot = async (data) =>{
  let xlist_screenshotfile =  await db.screenshotapp_screenshotfile.findAll({
    limit: 1,
    where : {
      empcde: data.empcde,
      trankey : data.trankey
    }
  })

  xlist_screenshotfile = JSON.stringify(xlist_screenshotfile, null, 2);
  xlist_screenshotfile = JSON.parse(xlist_screenshotfile);

  return xlist_screenshotfile;
}

module.exports.getCaptures = async (data) =>{
  let xlist_capturefile =  await db.screenshotapp_capturefile.findAll({
    limit: 1,
    where : {
      empcde: data.empcde,
      capdate: moment().format("YYYY-MM-DD")
    },
    order: [["captime", "DESC"]],
  })

  xlist_capturefile = JSON.stringify(xlist_capturefile, null, 2);
  xlist_capturefile = JSON.parse(xlist_capturefile);

  return xlist_capturefile;
}

module.exports.saveSnapshot = async (data) => {
  const path = require('path');
  const basedir = path.resolve('./snapshots/')
  if (!fs.existsSync(basedir)) {
    fs.mkdirSync(basedir);
  }

  const empdir = path.resolve(`${basedir}/${data.empcde}/`);
  if (!fs.existsSync(empdir)) {
    fs.mkdirSync(empdir);
  }

  const datedir = path.resolve(`${empdir}/${moment().format('MM-DD-YYYY')}`);
  if (!fs.existsSync(datedir)) {
    fs.mkdirSync(datedir);
  }

  fs.writeFileSync(`${datedir}/WC_${moment().format('MM-DD-YYYY HHmmss')}.jpg`, data.image, function (err) {
    if (err) {
      console.log(err)
    } else {
      console.log(`${datedir}/WC_${moment().format('MM-DD-YYYY HHmmss')}.jpg`)
    }
  })

  const snapshotfile = {
    empcde: data.empcde,
    directoryname: datedir,
    imagename: `WC_${moment().format('MM-DD-YYYY HHmmss')}.jpg`,
    date: moment().format('YYYY-MM-DD'),
    time: moment().format('HH:mm:ss'),
    trankey: data.trankey,
    tranrun: data.tranrun,
    reason: data.reason
  }

  await db.screenshotapp_snapshotfile.create(snapshotfile)
    .then(() => {
      // return snapshotfile;
      console.log('snapshot saved');
      // global.socket.emit('snapshot_lastlog' , snapshotfile)
      // return res.status(201).json({ message: `Handling ${req.method} request to ${req.originalUrl}` });
    })

}

module.exports.isIterable = (obj) => {
  // checks for null and undefined
  if (obj == null) {
    return false;
  }
  return typeof obj[Symbol.iterator] === 'function';
}

module.exports.GetMFDocnum = async (model, record, field, prefix, digit) => {
  for (const rec of record) {
    let updatedCode = `${prefix}-${'0'.repeat(digit - 1)}1`;
    retry: while (true) {
      const data = await model.findOne({
        attributes: [field],
        order: [[field, "DESC"]],
        raw: true
      });
      let codeExist = false;

      if (data != null) {
        const fieldIncrement = Number(data[field].toString().match(/\d+/g)) + 1;
        updatedCode = `${prefix}-${'0'.repeat(digit - fieldIncrement.toString().length)}${fieldIncrement}`;
        await model
          .findOne({
            where: {
              [field]: updatedCode,
            },
          })
          .then((result) => {
            if (result) {
              codeExist = true;
            }
          });
      }
      if (codeExist) {
        continue retry
      }
      rec[field] = updatedCode;
      break;
    }
  }
};

module.exports.getCode = async (model, field) => {
  let code = await model.findOne({
    attributes: [field]
  });
  console.log(code[field]);
  return code[field];
}

module.exports.updateCode = async (record) => {
  const fieldIncrement = Number(record.toString().match(/\d+/g)[0]) + 1;
  const prefix = record.toString().match(/[a-zA-Z]+/g)[0];
  const updatedCode = `${prefix}-${'0'.repeat(16 - fieldIncrement.toString().length)}${fieldIncrement}`;
  return updatedCode;
}

module.exports.UserfileEncryptor = async (password) => {
  switch (PASSWORDTYPE) {
    case PWDTYPE.BCRYPT:
      // return await bcrypt.hashSync(password, BCRYPTSALT);
      break;
    case PWDTYPE.SHA1:
      return crypto
        .createHash('sha1')
        .update(password)
        .digest('hex')
  }
}
module.exports.flash_dec = (str) => {
  var encrypted = new Buffer(str, 'base64').toString('ascii');
  var iv = new Buffer(encrypted.substr(0, 24), 'base64');
  var cipher = new Buffer(encrypted.substr(24), 'base64');
  var key = new Buffer(ENC_KEY, 'base64');

  var dec = crypto.createDecipheriv('aes-256-cbc', key, iv);
  var dec_data = dec.update(cipher, 'binary', 'utf8');
  return dec_data;
};

module.exports.exportFile = (req, res) => {
  const selectedImport = req.query['selectedImported'];
  const selectedAppcde = req.query['selectedAppcde'];
  const db = MODELS[selectedAppcde];
  const model = require('../models/index.js')[`${MODELS[selectedAppcde]}_${selectedImport}`];
  const fields = importFiles[db][selectedImport];
  let data = "";
  for (let i = 0; i < Object.values(importFiles[db][selectedImport]).length; i++) {
    const selectedField = fields[i];
    const length = model.tableAttributes[selectedField.fieldName].type._length;
    data += `${selectedField.title} (${length} char.)`;
    if (selectedField.options) {
      data += `(value = ${selectedField.options.join(", ")})`;
    }
    if (selectedField.requiredIF) {
      const fieldName = selectedField.requiredIF.fieldName;
      const options = selectedField.requiredIF.options;
      const title = fields.find(e => e.fieldName === fieldName).title;
      data += `(value = If ${title} = ${options.join(", ")})`;
    }
    data += '\t';
  }
  const path = __dirname + `/../tmp/`;
  const filename = path + `${selectedImport}_${Date.now()}`;
  if (!fs.existsSync(path)) {
    fs.mkdir(path, (err) => console.log(`[_app.js]: ${err}`));
  }
  fs.writeFile(`${filename}.txt`, data, (err) => {
    if (err) {
      console.log(`Error: ${err}`);
    } else {
      res.download(`${filename}.txt`, (err) => {
        if (!err) {
          fs.unlink(`${filename}.txt`, (err) => {
            if (err) {
              console.log(`[_app.js][71] ${err}`)
            }
          });
        }
      });
    }
  });
}
module.exports.checkAutoDoc = async (trncde) => {
  const model = require('../models/index.js').ng_tracchizons_documentseriesfile;
  let chkauto = false;
  await model.findOne({
    where: {
      trncde: trncde
    }
  }).then(result => {
    chkauto = result.chkauto ? true : false;
  });
  return chkauto;
}

module.exports.updateDocnum = async (docnum, trncde) => {
  const month = moment().format('MM');
  const year = moment().format('YY');
  const fieldIncrement = Number(docnum.toString().match(/\d+/g)[2]) + 1;
  const trncode = docnum.toString().match(/[a-zA-Z]+/g)[0];
  const updatedDocnum = `${trncode}-${year}-${month}-${'0'.repeat(5 - fieldIncrement.toString().length)}${fieldIncrement}`;
  const model = require('../models/index.js').ng_tracchizons_documentseriesfile;
  await model.update(
    {
      docnum: updatedDocnum
    },
    {
      where: {
        trncde: trncde
      }
    });
  return updatedDocnum;
}

module.exports.exportFile = (req, res) => {
  res.download(__dirname + '/../tmp/sample.txt');
};

//* IMPORT DATA
const MODELS = {
  ACC: 'accounting'
}
const MODEL_LABELS = {
  accounting: {
    accountsfile: 'Chart of Accounts',
    currencyfile: 'Currency File',
  }
}
// eslint-disable-next-line no-unused-vars
const RegexList = {
  // eslint-disable-next-line no-useless-escape
  Email: /^(([^<>()\[\]\.,;:\s@\"]+(\.[^<>()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i
}
const importFiles = {
  accounting: {
    accountsfile: [
      {
        title: 'Account Code',
        fieldName: 'actcde',
        // regex: [{ regex: RegexList.Email, title: 'email' }],
        // options: ['Current Assets', 'Fixed Assets', 'Other Assets', 'Cost of Goods', 'Equity', 'Current Liabilities', 'Revenue', 'Expense']
      },
      {
        title: 'Account Name',
        fieldName: 'actdsc',
        // regex: [{ regex: RegexList.Email, title: 'email' }],
        // requiredIF: { fieldName: 'acttyp', options: ['Expense', 'Revenue', 'Cost of Goods'] },
        // requiredData: { 
        //     model2: (require('../models/index.js').appsystem_applicationfile).findAll({ raw: true }),
        //     model: 'appsystem_applicationfile',
        //     field: 'appcde'
        // }
      },
      {
        title: 'Account Type',
        fieldName: 'accounttype',
        options: ['Current Assets', 'Fixed Assets', 'Other Assets', 'Cost of Goods', 'Equity', 'Current Liabilities', 'Revenue', 'Expense']
      },
      {
        title: 'Closing Account',
        fieldName: 'cloact',
        requiredIF: { fieldName: 'accounttype', options: ['Expense', 'Revenue', 'Cost of Goods'] }
      }
    ],
    currencyfile: [
      {
        title: 'Currency Code',
        fieldName: 'curcde'
      },
      {
        title: 'Description',
        fieldName: 'curdsc'
      },
    ]
  }
};
let arrErrors = [];
let arrData = [];
const AddMessage = (message = '', line = 0, done = false) => {
  global.socket.emit('import', { message: message, line: line, done: done });
  arrErrors.push({ message: message, line: line });
}
const validator = async (params = { value, type, length, allowNull, lineIndex, tabIndex, modelData, model, fields, currentRowValue, db, table }) => {
  // * [Re-initialized parameter to shorten variables.]
  const value = params.value;
  const type = params.type.trim();
  const length = params.length;
  const allowNull = params.allowNull;
  const lineIndex = params.lineIndex;
  const tabIndex = params.tabIndex;
  let model = params.model;
  const fields = params.fields;
  const currentRowValue = params.currentRowValue;
  const selectedField = params.fields[tabIndex];

  if (!arrData) {
    arrData = {};
  }
  if (!arrData) {
    arrData = {};
  }
  if (!arrData[lineIndex - 1]) {
    arrData[lineIndex - 1] = {};
  }
  if (!arrData[lineIndex - 1][selectedField.fieldName]) {
    arrData[lineIndex - 1][selectedField.fieldName] = "";
  }
  arrData[lineIndex - 1][selectedField.fieldName] = value;
  // * [Validate: Check value if blank.]
  if (!value.length > 0 && !allowNull) {
    AddMessage(`[${selectedField.title}] should not be blank in [${converter.toOrdinal(tabIndex + 1)}] field.`, lineIndex);
  }
  // * [Validate: Check length of value if valid.]
  if (value.length > length) {
    AddMessage(`Invalid [${converter.toOrdinal(tabIndex + 1)}] field. [${selectedField.title}] field should atleast not more than ${length} char(s).`, lineIndex);
  }
  // * [Validate: Check value type.]
  switch (type) {
    case 'STRING':
    case 'TEXT':
    case 'CHAR':
      if ((typeof value).toUpperCase() !== 'STRING') {
        AddMessage(`Invalid type ${typeof value} in [${converter.toOrdinal(tabIndex + 1)}] field it must be string type.`, lineIndex);
      }
      break;
    case 'INTEGER':
    case 'TINYINT':
    case 'DOUBLE':
    case 'FLOAT':
    case 'SMALLINT':
    case 'NUMBER':
    case 'DECIMAL':
    case 'BIGINT':
      if ((typeof value).toUpperCase() !== 'NUMBER') {
        AddMessage(`Invalid type ${typeof value} in [${converter.toOrdinal(tabIndex + 1)}] field it must be number type.`, lineIndex);
      }
      break;
    case 'DATE':
    case 'DATEONLY':
      if (value instanceof Date) {
        AddMessage(`Invalid type ${typeof value} in [${converter.toOrdinal(tabIndex + 1)}] field it must be date type.`, lineIndex);
      }
      break;
  }
  // * [Validate: Character base on regex format pass in parameter 'regex'.]
  if (selectedField.regex) {
    for (let k = 0; k < selectedField.regex; k++) {
      if (!selectedField.regex[k].regex.test(value)) {
        AddMessage(`Invalid character in [${converter.toOrdinal(tabIndex + 1)}] field${selectedField.regex[k].title ? `. It must be '${selectedField.regex[1]}' format` : ''}.`, lineIndex);
      }
    }
  }
  // * [Validate: Value must be in options array if options exist in field.]
  if (selectedField.options && !allowNull) {
    if (!selectedField.options.map(e => e.toLowerCase()).includes(value.toLowerCase())) {
      AddMessage(`Value must be ${selectedField.options.filter((e, i) => i !== selectedField.options.length - 1)
        .map(e => e.toLowerCase()).join(', ')} or ${selectedField.options[selectedField.options.length - 1].toLowerCase()} in [${converter.toOrdinal(tabIndex + 1)}] field.`,
        lineIndex);
    }
  }
  // * [Validate: Check if value already exist in master file [Duplicate Entry].]
  if (!allowNull) {
    await model.findAndCountAll({ where: { [selectedField.fieldName]: value } }).then(e => {
      if (e.count > 0) {
        AddMessage(`Duplicate entry in [${converter.toOrdinal(tabIndex + 1)}] field.`, lineIndex);
      }
    });
  }
  // * [Validate: Value if exist in options with condition.]
  if (selectedField.requiredIF) {
    if (currentRowValue) {
      const selectedValue = currentRowValue[fields.findIndex(e => e.fieldName === selectedField.requiredIF.fieldName)];
      if (!selectedField.requiredIF.options.includes(selectedValue) && !value.length > 0) {
        AddMessage(`[${converter.toOrdinal(tabIndex + 1)}] field is required.`, lineIndex);
      }
    }
  }
  // * [Validate: Check value if exist in specific database/table/field. [Validate to other master file if exist]]
  if (selectedField.requiredData && !allowNull) {
    if (selectedField.requiredData.model) {
      model = require('../models/index.js')[selectedField.requiredData.model];
    }
    const y = await selectedField.requiredData.model2;
    if (!y.some(e => e[selectedField.requiredData.field] === value)) {
      AddMessage(`Invalid entry of data in [${converter.toOrdinal(tabIndex + 1)}] field.`, lineIndex);
    }
  }
};
module.exports.lstv_func = async (action, string, req, res) => {
  // console.log(action, string);
  let values = new Object;
  //https://h24.lstventures.com/lstv_portal/ess/lstv_sys_func_nodejs.php
  const response = await axios.post('http://localhost/lstv/lstv_sys_func_nodejs.php', {
    action: action,
    data: string
  })
    .catch(result => res.sendStatus(500))
  switch (response.status) {
    case 200:
      if (action === 'seccde' || action === 'encrypt') {
        return await response.data;
      } else {
        //decrypt return
        const decrypted_data = await response.data.ret;
        const delimited = decrypted_data.toString().split('|');
        delimited.map(then => {
          const split = then.split("=");
          if (split.length > 1) {
            values[split[0]] = split[1];
          } else {
            values = then;
          }
        });
        return values;
      }
  }
}
module.exports.importFile = async (req, res) => {
  if (req.filename) {
    clear();
    arrErrors = [];
    const file = req.filename;
    const path = req.filepath;
    var buf = fs.readFileSync(path + file);
    var wb = XLSX.read(buf, { type: 'buffer' });

    // console.log(wb.Sheets.Sheet1)
    // Object.keys(wb.Sheets.Sheet1).map((e, i) => console.log(/\d+/.test(e).))
    const isFirstLineHeader = Boolean.parse(req.query['isFirstLineHeader']);
    const selectedImport = req.query['selectedImported'];
    const selectedAppcde = req.query['selectedAppcde'];

    const fields = importFiles[MODELS[selectedAppcde]][selectedImport];
    const model = require('../models/index.js')[`${MODELS[selectedAppcde]}_${selectedImport}`];
    const modelData = await model.findAndCountAll();
    const fieldLength = fields.length;

    let tableData = XLSX.utils.sheet_to_json(wb.Sheets.Sheet1, { header: "A" });
    if (isFirstLineHeader) {
      tableData = XLSX.utils.sheet_to_json(wb.Sheets.Sheet1);
    }
    let fieldctrRequired = 0;
    const funcCheckField = new Promise((resolve) => {
      for (let i = 0; i < fieldLength; i++) {
        const allowNull = model.tableAttributes[fields[i].fieldName].allowNull;
        if (!allowNull) {
          fieldctrRequired++;
        }
        if (i === (fieldLength - 1)) {
          resolve();
        }
      }
    });
    funcCheckField.then(() => {
      if (tableData[0].length < fieldctrRequired) {
        AddMessage(`Column count did not match. It must be ${writtenNumber(fieldLength)} field(s).`, 1, true);
        return false;
      }
    });
    const func = new Promise((resolve) => {
      tableData.map(async (line, lineIndex) => {
        const currentRowValue = Object.values(line);
        for (let tabIndex = 0; tabIndex < currentRowValue.length; tabIndex++) {
          const tab = currentRowValue[tabIndex];
          const type = model.tableAttributes[fields[tabIndex].fieldName].type.constructor.key;
          const length = model.tableAttributes[fields[tabIndex].fieldName].type._length;
          const allowNull = model.tableAttributes[fields[tabIndex].fieldName].allowNull;
          await validator({
            value: tab.trim().toString(),
            type: type,
            length: length,
            allowNull: allowNull,
            lineIndex: lineIndex + 1,
            tabIndex: tabIndex,
            fields: fields,
            currentRowValue: currentRowValue,
            modelData: modelData,
            model: model,
            db: MODELS[selectedAppcde],
            table: selectedImport
          });
        }
        if (lineIndex + 1 == tableData.length) {
          resolve();
        }
      });
    })
    func.then(() => {
      if (arrErrors.length > 0) {
        res.send(arrErrors);
        AddMessage('', 0, true);
      } else {
        res.send(arrData);
        model.bulkCreate(arrData)
          .then(() => {
            AddMessage('Imported successfully.', 0, true);
          })
        // .catch(e => console.log(e))
      }
    })
  }
};

module.exports.getImportFile = (req, res) => {
  const appcde = req.query.appcde;
  res.send(MODEL_LABELS[MODELS[appcde]]);
}
module.exports.downloadImportFile = (req, res) => {
  const appcde = req.query.appcde;
  res.send(MODEL_LABELS[MODELS[appcde]]);
}