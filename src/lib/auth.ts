export type UserRole = 'Admin' | 'Viewer' | 'Manager';

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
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

const SESSION_USER_COOKIE = 'dashboard_session_user';

type SessionCookiePayload = {
  user: SessionUser;
  expiresAt: number;
};

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return atob(padded);
}

function readCookie(name: string) {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function clearSessionUserCookieLocally() {
  if (typeof document === 'undefined') return;
  document.cookie = `${SESSION_USER_COOKIE}=; Max-Age=0; path=/; samesite=lax`;
}

export async function registerUser(
  newUser: RegisterUserInput
): Promise<string | null> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(newUser),
  });

  const data = (await response.json()) as { message?: string };
  if (!response.ok) {
    return data.message ?? 'Failed to create account.';
  }

  return null;
}

export async function loginUser(
  emailInput: string,
  password: string,
  rememberMe = false
): Promise<string | null> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: emailInput, password, rememberMe }),
  });

  const data = (await response.json()) as { message?: string };
  if (!response.ok) {
    return data.message ?? 'Failed to sign in.';
  }

  return null;
}

export function getSessionUser(): SessionUser | null {
  if (typeof window === 'undefined') return null;

  try {
    const rawCookie = readCookie(SESSION_USER_COOKIE);
    if (!rawCookie) return null;

    const parsed = JSON.parse(
      decodeBase64Url(rawCookie)
    ) as SessionCookiePayload;
    if (!parsed?.user || typeof parsed.expiresAt !== 'number') {
      clearSessionUserCookieLocally();
      return null;
    }

    if (parsed.expiresAt <= Date.now()) {
      clearSessionUserCookieLocally();
      return null;
    }

    return parsed.user;
  } catch {
    clearSessionUserCookieLocally();
    return null;
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  clearSessionUserCookieLocally();
  void fetch('/api/auth/logout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
