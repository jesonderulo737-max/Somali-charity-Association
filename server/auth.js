import { randomBytes, randomUUID } from 'node:crypto';
import { betterAuth } from 'better-auth';
import { LibsqlDialect } from '@libsql/kysely-libsql';
import { fromNodeHeaders } from 'better-auth/node';
import { audit, one, RequestError, roles, sql, write } from './fundraising-db.js';
import { normalizeEmail } from './sco-services.js';
import { deliver, enqueue } from './email-queue.js';

const authInstances = new Map();

export function makeAuth(config, db, mail) {
  return betterAuth({
    database: { dialect: new LibsqlDialect({ url: config.url, authToken: config.authToken }), type: 'sqlite' },
    baseURL: config.origin,
    basePath: '/api/auth',
    secret: config.secret,
    trustedOrigins: [config.origin],
    advanced: { useSecureCookies: config.origin.startsWith('https://'), ipAddress: { ipAddressHeaders: ['x-vercel-forwarded-for', 'x-real-ip'] } },
    session: { expiresIn: 8 * 3600, updateAge: 1800, cookieCache: { enabled: false } },
    rateLimit: {
      enabled: true, storage: 'database', window: 60, max: 60,
      customRules: { '/sign-in/email': { window: 900, max: 8 }, '/request-password-reset': { window: 900, max: 4 } },
    },
    emailAndPassword: {
      enabled: true, disableSignUp: true, requireEmailVerification: true,
      minPasswordLength: 12, resetPasswordTokenExpiresIn: 900, revokeSessionsOnPasswordReset: true,
      async sendResetPassword({ user, url }) {
        if (!mail?.canSend(user.email)) return;
        const staff = await one(db, sql('SELECT active FROM staff WHERE user_id=?', user.id));
        if (!staff?.active) return;
        const id = randomUUID();
        await enqueue(db, { id, key: 'password:' + id, kind: 'password_reset', priority: 1, email: user.email, payload: { url, expiresAt: Date.now() + 900000 } });
        await deliver(db, mail, { jobId: id });
      },
    },
  });
}

export function authFor(config, db, mail) {
  const key = config.environment + ':' + config.origin;
  if (!authInstances.has(key)) authInstances.set(key, makeAuth(config, db, mail));
  return authInstances.get(key);
}

export async function currentStaff(auth, db, req) {
  const result = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!result?.user?.emailVerified) return null;
  const record = await one(db, sql('SELECT role,active FROM staff WHERE user_id=?', result.user.id));
  return record?.active ? { id: result.user.id, email: result.user.email, name: result.user.name, role: record.role } : null;
}

export async function provisionStaff(auth, db, { email, name, role, actor = null }) {
  email = normalizeEmail(email);
  name = typeof name === 'string' ? name.trim() : '';
  if (!email || !name || name.length > 120 || !roles.includes(role) || (actor && role === 'owner')) {
    throw new RequestError(400, 'invalid-staff');
  }
  const existing = await one(db, sql('SELECT id FROM "user" WHERE email=?', email));
  if (existing) throw new RequestError(409, 'email-exists');
  const context = await auth.$context;
  const user = await context.internalAdapter.createUser({ email, name, emailVerified: true });
  try {
    await context.internalAdapter.createAccount({
      accountId: user.id, userId: user.id, providerId: 'credential',
      password: await context.password.hash(randomBytes(32).toString('base64url')),
    });
    await write(db, async tx => {
      await tx.execute(sql('INSERT INTO staff VALUES (?,?,1,?)', user.id, role, Date.now()));
      await audit(tx, actor, 'provision', 'staff', user.id, { role });
    });
  } catch (error) {
    await context.internalAdapter.deleteUser(user.id);
    throw error;
  }
  return user.id;
}
