import { createHash, randomBytes } from 'crypto';
import { getDatabase } from './mongodb';
import { addActivityLog } from './activityRepo';

export type UserRole = 'Admin' | 'Viewer' | 'Manager';

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
};

type StoredUser = AuthUser & {
  passwordHash: string;
  passwordSalt: string;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
  failedAttempts: number;
  lockedUntil: number | null;
};

type SessionDoc = {
  token: string;
  userId: string;
  expiresAt: number;
  createdAt: number;
};

export type RegisterUserInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
};

const USERS_COLLECTION = 'users';
const SESSIONS_COLLECTION = 'sessions';
const SESSION_HOURS = 8;
const REMEMBER_ME_DAYS = 30;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

function now() {
  return Date.now();
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, ' ');
}

function isValidRole(role: string): role is UserRole {
  return role === 'Admin' || role === 'Viewer' || role === 'Manager';
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email);
}

function isValidName(name: string) {
  return /^[A-Za-z][A-Za-z' -]{1,39}$/.test(name);
}

function validatePasswordStrength(password: string): string | null {
  if (password.length < 8 || password.length > 64) {
    return 'Password must be between 8 and 64 characters.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/\d/.test(password)) {
    return 'Password must include at least one number.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must include at least one special character.';
  }
  return null;
}

function createSalt() {
  return randomBytes(16).toString('hex');
}

function hashPassword(password: string, salt: string) {
  return createHash('sha256').update(`${salt}:${password}`).digest('hex');
}

function createUserId() {
  return `usr_${now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function createSessionToken() {
  return randomBytes(32).toString('hex');
}

function buildSessionUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
}

async function usersCollection() {
  const db = await getDatabase();
  return db.collection<StoredUser>(USERS_COLLECTION);
}

async function sessionsCollection() {
  const db = await getDatabase();
  return db.collection<SessionDoc>(SESSIONS_COLLECTION);
}

async function ensureSeedUser() {
  const users = await usersCollection();
  const existingCount = await users.countDocuments();
  if (existingCount > 0) return;

  const seedInput: RegisterUserInput = {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@company.com',
    password: 'Admin@1234',
    role: 'Admin',
  };

  const salt = createSalt();
  const seedUser: StoredUser = {
    id: createUserId(),
    firstName: seedInput.firstName,
    lastName: seedInput.lastName,
    email: seedInput.email,
    role: seedInput.role,
    passwordSalt: salt,
    passwordHash: hashPassword(seedInput.password, salt),
    isActive: true,
    createdAt: now(),
    updatedAt: now(),
    failedAttempts: 0,
    lockedUntil: null,
  };

  await users.insertOne(seedUser);
}

export async function registerUser(input: RegisterUserInput) {
  const firstName = normalizeName(input.firstName);
  const lastName = normalizeName(input.lastName);
  const email = normalizeEmail(input.email);

  if (!isValidName(firstName) || !isValidName(lastName)) {
    return { error: 'Please enter a valid first and last name.' };
  }
  if (!isValidEmail(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!isValidRole(input.role)) {
    return { error: 'Invalid role selected.' };
  }

  const passwordError = validatePasswordStrength(input.password);
  if (passwordError) return { error: passwordError };

  const users = await usersCollection();
  const existing = await users.findOne({ email });
  if (existing) {
    return { error: 'Email is already registered.' };
  }

  const salt = createSalt();
  const secureUser: StoredUser = {
    id: createUserId(),
    firstName,
    lastName,
    email,
    role: input.role,
    passwordSalt: salt,
    passwordHash: hashPassword(input.password, salt),
    isActive: true,
    createdAt: now(),
    updatedAt: now(),
    failedAttempts: 0,
    lockedUntil: null,
  };

  await users.insertOne(secureUser);
  await addActivityLog({
    action: 'Created account',
    subject: `${firstName} ${lastName} (${email})`,
    by: `${firstName} ${lastName}`,
    type: 'success',
  });

  return { error: null };
}

export async function loginUser(
  emailInput: string,
  password: string,
  rememberMe: boolean
) {
  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { error: 'Password is required.' };
  }

  await ensureSeedUser();

  const users = await usersCollection();
  const user = await users.findOne({ email });
  if (!user) {
    return { error: 'No account found for this email.' };
  }

  if (user.lockedUntil && user.lockedUntil > now()) {
    return { error: 'Account temporarily locked. Try again later.' };
  }

  const isValid =
    hashPassword(password, user.passwordSalt) === user.passwordHash;
  if (!isValid) {
    const attempts = user.failedAttempts + 1;
    const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;

    await users.updateOne(
      { id: user.id },
      {
        $set: {
          failedAttempts: shouldLock ? 0 : attempts,
          lockedUntil: shouldLock ? now() + LOCKOUT_MINUTES * 60 * 1000 : null,
          updatedAt: now(),
        },
      }
    );

    return { error: 'Invalid password.' };
  }

  if (!user.isActive) {
    return { error: 'This account is inactive. Contact an administrator.' };
  }

  await users.updateOne(
    { id: user.id },
    {
      $set: {
        failedAttempts: 0,
        lockedUntil: null,
        updatedAt: now(),
      },
    }
  );

  const ttlMs = rememberMe
    ? REMEMBER_ME_DAYS * 24 * 60 * 60 * 1000
    : SESSION_HOURS * 60 * 60 * 1000;

  const session: SessionDoc = {
    token: createSessionToken(),
    userId: user.id,
    expiresAt: now() + ttlMs,
    createdAt: now(),
  };

  const sessions = await sessionsCollection();
  await sessions.insertOne(session);

  const sessionUser = buildSessionUser(user);

  await addActivityLog({
    action: 'Signed in',
    subject: `${sessionUser.firstName} ${sessionUser.lastName}`,
    by: `${sessionUser.firstName} ${sessionUser.lastName}`,
    type: 'auth',
  });

  return {
    error: null,
    token: session.token,
    expiresAt: session.expiresAt,
    user: sessionUser,
  };
}

export async function clearSession(token: string) {
  const sessions = await sessionsCollection();
  await sessions.deleteOne({ token });
}
