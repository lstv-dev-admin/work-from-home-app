require('dotenv').config()
const env = process.env.ISPRODUCTION ? (process.env.ISPRODUCTION == 'true' ? true : false) : true;
const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const Routes = require('./routes/index.js');
const jwt = require('jsonwebtoken');
const db = require('./config/config.js')[env === "true" ? 'production': 'development'];
const { JWT_SECRET } = require('./config/config.js');
const crypto = require('crypto');
const token_whitelist = require('./routes/custom.js').token_whitelist;
const { lstv_func } = require('./controllers/_app.js');
const cors = require('cors');
require("./hooks/index.js");


// [ Middleware ] Validator of model access

app.all('/lstv/api/*', async(req, res, next) => {    
    if (!db) {
        res.status(500);
    }
    const dblist = Object.values(db.databases).map(e => e.name); 
    try {
        const path = req.path.split('/').filter(e => e)[2];  
        const pathDirection = req.path.split('/').filter(e => e)[2] + (req.path.split('/').filter(e => e)[3] ? ('/' + req.path.split('/').filter(e => e)[3]) : '');
        const excludes = [
            'validateuser',
            'lstvfunc',
            'auth/login',
            'auth/logout',
            'utility/export',
            'logtime',
            'checkemplog',
            'getdailylog/items',
            'getimages/items',
            'getemployee',
            'updateparams',
            'create',
            'updateemp',
            'deleteemp',
            'getlogimage',
            'adminlogin',
            'getuser',
            'createuser',
            'getdailylog_summarized/items',
            'updateuser',
            'getsyspar',
            'updatesyspar'
        ]
        if (!excludes.includes(pathDirection)) {
            let comcde;
            if (req.headers.comcde) {
                comcde = await lstv_func('decrypt',req.headers.comcde, req, res);
            }
            if(dblist.some(e => e === path)) {
                if(req.headers.authorization)
                {
                    const token = req.headers.authorization.split(' ');
                    if(token[0].toLowerCase() === 'bearer') {
                        // const appcde = req.path.split('/')[2].toUpperCase();
                        jwt.verify(token[1], JWT_SECRET, async (err, decoded) => {
                            let compare_comcde = decoded.comcde;
                            // console.log(compare_comcde)
                            if (req.headers.comcde) {
                                if (!decoded.comcde) {
                                    res.status(401).send('Invalid request.');
                                }
                                compare_comcde = await lstv_func('decrypt', decoded.comcde, req, res);
                            }
                            const enc = crypto
                            .createHash('sha1')
                            .update(req.headers.comcde ? (compare_comcde + decoded.usrcde + decoded.usrlvl) : (decoded.usrcde + decoded.usrlvl))
                            .digest('hex');
                            // if (!env) {
                            //     if (!token_whitelist.hasOwnProperty(enc)) {
                            //         res.status(401).send('Unauthorized 1');
                            //     } else {
                            //         if (token_whitelist[enc] !== token[1]) {
                            //             res.status(401).send('Unauthorized 2');
                            //         }
                            //     }
                            // }
                            if(err) {
                                res.status(401).send('Unauthorized 3');
                            } else {
                                if (req.headers.comcde) {
                                    if (compare_comcde === comcde) {
                                        next();
                                    } else {
                                        res.status(401).send('Unauthorized 4');
                                    }
                                } else {
                                    next();
                                }
                                // const ref = req.header('Referer');
                                // const u = url.parse(ref);
                                // if(ref) {
                                //     if(u && u.hostname === 'localhost') {
                                //         next();
                                //     } else {
                                //         res.sendStatus(401);
                                //     }
                                // } else {
                                //     res.sendStatus(401);
                                // }
                            }
                        });
                        
                    /*  const access = models.dbsystem_company_progconf.findAndCountAll({ 
                            where: { 
                                comcde: tokenExtract.comcde,
                                appcde: appcde
                            }
                        });

                        access.then(e => { 
                            if(e.count > 0 || path === 'lstv_dbsystem') {
                                next();
                            } else {
                                res.status(401).send('Unauthorized');
                            }
                        }); */
                    }
                    else {
                        res.status(401).send('Unauthorized 5');
                    }
                }
                else
                {
                    res.status(401).send('Unauthorized 6');
                }
            } 
            else {
                res.status(401).send('Unauthorized 7');
                // next();
            }      
        } else {
            next();
        }  
    } catch (error) {
        console.log(error)
        res.status(401).send('Unauthorized 8');
    }
});
app.use(cors({
    // credentials: true, 
    origin: '*',
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    preflightContinue: true,
    optionsSuccessStatus: 200,
    exposedHeaders: 'X-Total-Count'
}))
app.use(bodyParser.urlencoded({
    extended: true
}));

app.use(bodyParser.json());
app.use("/lstv/api", Routes);

module.exports = app;
