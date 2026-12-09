const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const prisma = require('./prismaClient');

// We serialize the user id to the session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// We deserialize the user by querying the database
passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'mock_client_id';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || 'mock_client_secret';
const CALLBACK_URL = process.env.BACKEND_URL ? `${process.env.BACKEND_URL}/api/auth/google/callback` : 'http://localhost:5000/api/auth/google/callback';

passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: CALLBACK_URL
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails[0].value;

      // 1. Domain Enforcement (Must be college domain)
      if (!email.endsWith('@swaminarayanuniversity.ac.in')) {
        return done(null, false, { message: 'Unauthorized domain' });
      }

      // 2. Lookup existing user (Database Verification)
      let user = await prisma.user.findUnique({ where: { email } });

      if (!user) {
        // If strict mode, we reject. For MVP, we can auto-provision as STUDENT if domain matches.
        user = await prisma.user.create({
          data: {
            email,
            name: profile.displayName,
            role: 'STUDENT',
            status: 'ACTIVE'
          }
        });
      }

      if (user.status !== 'ACTIVE') {
        return done(null, false, { message: 'Account disabled' });
      }

      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));
