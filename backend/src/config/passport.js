const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const { User } = require('../models');

// Only configure strategies if environment variables are set
console.log('🔍 Checking Google OAuth configuration...');
console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? '✅ Set' : '❌ Not set');
console.log('GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? '✅ Set' : '❌ Not set');

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  console.log('✅ Configuring Google OAuth strategy...');
  // Google OAuth Strategy
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Google ID
      let user = await User.findOne({ googleId: profile.id });
      
      if (user) {
        return done(null, user);
      }
      
      // Check if user exists with this email
      user = await User.findOne({ email: profile.emails[0].value });
      
      if (user) {
        // Link Google account to existing user
        user.googleId = profile.id;
        user.provider = user.provider || [];
        if (!user.provider.includes('google')) {
          user.provider.push('google');
        }
        await user.save();
        return done(null, user);
      }
      
      // Create new user
      user = await User.create({
        googleId: profile.id,
        firstName: profile.name.givenName,
        lastName: profile.name.familyName,
        email: profile.emails[0].value,
        avatar: profile.photos[0].value,
        provider: ['google'],
        isEmailVerified: true, // Google emails are already verified
        role: 'student' // Default role
      });
      
      done(null, user);
    } catch (error) {
      console.error('Google OAuth Error:', error);
      done(error, null);
    }
  }));
} else {
  console.warn('⚠️  Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env file');
  console.warn('Current values:', {
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || 'not set',
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || 'not set'
  });
}

console.log('🔍 Checking Facebook OAuth configuration...');
console.log('FACEBOOK_APP_ID:', process.env.FACEBOOK_APP_ID ? '✅ Set' : '❌ Not set');
console.log('FACEBOOK_APP_SECRET:', process.env.FACEBOOK_APP_SECRET ? '✅ Set' : '❌ Not set');

if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  console.log('✅ Configuring Facebook OAuth strategy...');
  // Facebook OAuth Strategy
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: "/api/auth/facebook/callback",
    profileFields: ['id', 'emails', 'name', 'picture.type(large)']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user already exists with this Facebook ID
      let user = await User.findOne({ facebookId: profile.id });
      
      if (user) {
        return done(null, user);
      }
      
      // Check if user exists with this email
      const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
      if (email) {
        user = await User.findOne({ email: email });
        
        if (user) {
          // Link Facebook account to existing user
          user.facebookId = profile.id;
          user.provider = user.provider || [];
          if (!user.provider.includes('facebook')) {
            user.provider.push('facebook');
          }
          await user.save();
          return done(null, user);
        }
      }
      
      // Create new user
      user = await User.create({
        facebookId: profile.id,
        firstName: profile.name.givenName,
        lastName: profile.name.familyName,
        email: email,
        avatar: profile.photos && profile.photos[0] ? profile.photos[0].value : null,
        provider: ['facebook'],
        isEmailVerified: email ? true : false, // Facebook emails might not always be available
        role: 'student' // Default role
      });
      
      done(null, user);
    } catch (error) {
      console.error('Facebook OAuth Error:', error);
      done(error, null);
    }
  }));
} else {
  console.warn('⚠️  Facebook OAuth not configured. Set FACEBOOK_APP_ID and FACEBOOK_APP_SECRET in .env file');
  console.warn('Current values:', {
    FACEBOOK_APP_ID: process.env.FACEBOOK_APP_ID || 'not set',
    FACEBOOK_APP_SECRET: process.env.FACEBOOK_APP_SECRET || 'not set'
  });
}

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;