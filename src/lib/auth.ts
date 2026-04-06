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

type LegacyUser = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
};

export type RegisterUserInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
};

export type SessionUser = AuthUser;

const USERS_KEY = 'admin-dashboard-users';
const SESSION_KEY = 'admin-dashboard-session';
const SESSION_HOURS = 8;
const REMEMBER_ME_DAYS = 30;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

import { appendActivityLog } from './activity';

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

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function createSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function sha256(value: string) {
  const buffer = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value)
  );
  return bytesToHex(new Uint8Array(buffer));
}

async function hashPassword(password: string, salt: string) {
  return sha256(`${salt}:${password}`);
}

function isLegacyUser(user: unknown): user is LegacyUser {
  if (!user || typeof user !== 'object') return false;
  const candidate = user as Record<string, unknown>;
  return (
    typeof candidate.firstName === 'string' &&
    typeof candidate.lastName === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.password === 'string' &&
    typeof candidate.role === 'string' &&
    isValidRole(candidate.role)
  );
}

function isStoredUser(user: unknown): user is StoredUser {
  if (!user || typeof user !== 'object') return false;
  const candidate = user as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.firstName === 'string' &&
    typeof candidate.lastName === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.role === 'string' &&
    isValidRole(candidate.role) &&
    typeof candidate.passwordHash === 'string' &&
    typeof candidate.passwordSalt === 'string' &&
    typeof candidate.isActive === 'boolean' &&
    typeof candidate.createdAt === 'number' &&
    typeof candidate.updatedAt === 'number' &&
    typeof candidate.failedAttempts === 'number' &&
    (typeof candidate.lockedUntil === 'number' ||
      candidate.lockedUntil === null)
  );
}

function now() {
  return Date.now();
}

function createUserId() {
  return `usr_${now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function getRawUsers(): Array<StoredUser | LegacyUser> {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(entry => isStoredUser(entry) || isLegacyUser(entry));
    }
  } catch {
    // ignore invalid storage payload
  }
  return [];
}

function saveRawUsers(users: Array<StoredUser | LegacyUser>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getUsers(): AuthUser[] {
  return getRawUsers()
    .map(user => {
      if (isStoredUser(user)) {
        return {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        };
      }

      return {
        id: `legacy_${normalizeEmail(user.email)}`,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      };
    })
    .filter(user => isValidEmail(user.email));
}

export async function ensureSeedUser() {
  const users = getRawUsers();
  if (users.length > 0) return users;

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
    passwordHash: await hashPassword(seedInput.password, salt),
    isActive: true,
    createdAt: now(),
    updatedAt: now(),
    failedAttempts: 0,
    lockedUntil: null,
  };

  saveRawUsers([seedUser]);
  return [seedUser];
}

export async function registerUser(
  newUser: RegisterUserInput
): Promise<string | null> {
  if (typeof window === 'undefined')
    return 'Registration is unavailable on server.';

  const firstName = normalizeName(newUser.firstName);
  const lastName = normalizeName(newUser.lastName);
  const email = normalizeEmail(newUser.email);

  if (!isValidName(firstName) || !isValidName(lastName)) {
    return 'Please enter a valid first and last name.';
  }
  if (!isValidEmail(email)) {
    return 'Please enter a valid email address.';
  }
  if (!isValidRole(newUser.role)) {
    return 'Invalid role selected.';
  }

  const passwordError = validatePasswordStrength(newUser.password);
  if (passwordError) return passwordError;

  const users = getRawUsers();
  const alreadyExists = users.some(u => normalizeEmail(u.email) === email);
  if (alreadyExists) {
    return 'Email is already registered.';
  }

  const salt = createSalt();
  const secureUser: StoredUser = {
    id: createUserId(),
    firstName,
    lastName,
    email,
    role: newUser.role,
    passwordSalt: salt,
    passwordHash: await hashPassword(newUser.password, salt),
    isActive: true,
    createdAt: now(),
    updatedAt: now(),
    failedAttempts: 0,
    lockedUntil: null,
  };

  saveRawUsers([...users, secureUser]);
  appendActivityLog({
    action: 'Created account',
    subject: `${firstName} ${lastName} (${email})`,
    by: `${firstName} ${lastName}`,
    type: 'success',
  });
  return null;
}

function setSessionUser(user: SessionUser, rememberMe: boolean) {
  if (typeof window === 'undefined') return;
  const issuedAt = now();
  const ttlMs = rememberMe
    ? REMEMBER_ME_DAYS * 24 * 60 * 60 * 1000
    : SESSION_HOURS * 60 * 60 * 1000;

  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      user,
      issuedAt,
      expiresAt: issuedAt + ttlMs,
    })
  );
}

async function migrateLegacyUserIfNeeded(
  users: Array<StoredUser | LegacyUser>,
  legacyUser: LegacyUser
): Promise<StoredUser> {
  const salt = createSalt();
  const migrated: StoredUser = {
    id: createUserId(),
    firstName: normalizeName(legacyUser.firstName),
    lastName: normalizeName(legacyUser.lastName),
    email: normalizeEmail(legacyUser.email),
    role: legacyUser.role,
    passwordSalt: salt,
    passwordHash: await hashPassword(legacyUser.password, salt),
    isActive: true,
    createdAt: now(),
    updatedAt: now(),
    failedAttempts: 0,
    lockedUntil: null,
  };

  const migratedUsers = users.map(existing =>
    isLegacyUser(existing) && normalizeEmail(existing.email) === migrated.email
      ? migrated
      : existing
  );
  saveRawUsers(migratedUsers);

  return migrated;
}

function buildSessionUser(user: StoredUser): SessionUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
}

export async function loginUser(
  emailInput: string,
  password: string,
  rememberMe = false
): Promise<string | null> {
  if (typeof window === 'undefined') return 'Login is unavailable on server.';

  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email)) return 'Please enter a valid email address.';
  if (!password) return 'Password is required.';

  const existing = getRawUsers();
  if (existing.length === 0) {
    await ensureSeedUser();
  }

  let users = getRawUsers();
  const match = users.find(u => normalizeEmail(u.email) === email);
  if (!match) return 'No account found for this email.';

  let secureUser: StoredUser;
  let passwordMatches = false;

  if (isStoredUser(match)) {
    secureUser = match;
    if (secureUser.lockedUntil && secureUser.lockedUntil > now()) {
      return 'Account temporarily locked. Try again later.';
    }

    const computedHash = await hashPassword(password, secureUser.passwordSalt);
    passwordMatches = computedHash === secureUser.passwordHash;
  } else {
    passwordMatches = match.password === password;
    if (passwordMatches) {
      secureUser = await migrateLegacyUserIfNeeded(users, match);
      users = getRawUsers();
    } else {
      return 'Invalid password.';
    }
  }

  if (!passwordMatches) {
    const next = users.map(user => {
      if (!isStoredUser(user) || normalizeEmail(user.email) !== email)
        return user;

      const attempts = user.failedAttempts + 1;
      const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;
      return {
        ...user,
        failedAttempts: shouldLock ? 0 : attempts,
        lockedUntil: shouldLock ? now() + LOCKOUT_MINUTES * 60 * 1000 : null,
        updatedAt: now(),
      };
    });
    saveRawUsers(next);

    return 'Invalid password.';
  }

  if (!secureUser.isActive) {
    return 'This account is inactive. Contact an administrator.';
  }

  const resetAttempts = users.map(user => {
    if (!isStoredUser(user) || normalizeEmail(user.email) !== email)
      return user;
    return {
      ...user,
      failedAttempts: 0,
      lockedUntil: null,
      updatedAt: now(),
    };
  });
  saveRawUsers(resetAttempts);

  setSessionUser(buildSessionUser(secureUser), rememberMe);
  appendActivityLog({
    action: 'Signed in',
    subject: `${secureUser.firstName} ${secureUser.lastName}`,
    by: `${secureUser.firstName} ${secureUser.lastName}`,
    type: 'auth',
  });
  return null;
}

export function getSessionUser(): SessionUser | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as {
      user?: SessionUser;
      issuedAt?: number;
      expiresAt?: number;
    };

    if (!parsed.user || typeof parsed.expiresAt !== 'number') {
      clearSession();
      return null;
    }

    if (parsed.expiresAt <= now()) {
      clearSession();
      return null;
    }

    const user = parsed.user;
    if (
      !user ||
      typeof user.id !== 'string' ||
      typeof user.firstName !== 'string' ||
      typeof user.lastName !== 'string' ||
      typeof user.email !== 'string' ||
      !isValidRole(user.role)
    ) {
      clearSession();
      return null;
    }

    return user;
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
}
