const passport = require('passport');
const JwtStrategy = require('passport-jwt').Strategy;
const {
  ExtractJwt
} = require('passport-jwt');
const models = require('./models/index.js');
const { JWT_SECRET } = require('./config/config.js');
const crypto = require('crypto');

passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: JWT_SECRET
}, async (payload, done) => {
  try {
    done(null, {});
    const shasum = crypto.createHash('sha1');
    const user = models.appsystem_users.findAndCountAll({ 
      where: { 
        comcde: payload.comcde,
        usrcde: payload.usrcde,
        usrpwd: shasum.update(payload.usrpwd).digest('hex')
      }
    })

    if (!user) {
      done(null, false);
    }

  } catch (error) {
    done(error,
      false);
  }
}));
