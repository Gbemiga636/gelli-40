import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  adminLogin,
  changeAdminPassword,
  listEntries,
  type GelliEntry,
} from "@/lib/supabase";

const SESSION_KEY = "gelli40-admin-session";

type Session = { username: string; password: string };

function loadSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (!parsed?.username || !parsed?.password) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveSession(session: Session | null) {
  try {
    if (!session) sessionStorage.removeItem(SESSION_KEY);
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
}

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [username, setUsername] = useState("gelli40");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [entries, setEntries] = useState<GelliEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [entriesError, setEntriesError] = useState("");
  const [query, setQuery] = useState("");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q),
    );
  }, [entries, query]);

  const refresh = async (s: Session) => {
    setLoadingEntries(true);
    setEntriesError("");
    try {
      const rows = await listEntries(s.username, s.password);
      setEntries(rows);
    } catch (err) {
      setEntries([]);
      setEntriesError(err instanceof Error ? err.message : "Could not load entries");
      if (String(err).toLowerCase().includes("unauthorized")) {
        saveSession(null);
        setSession(null);
      }
    } finally {
      setLoadingEntries(false);
    }
  };

  useEffect(() => {
    if (!session) return;
    void refresh(session);
  }, [session]);

  const onLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const result = await adminLogin(username.trim(), password);
      if (!result?.ok) {
        setLoginError("Invalid username or password");
        return;
      }
      const next = { username: username.trim(), password };
      saveSession(next);
      setSession(next);
      setPassword("");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const onChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;
    if (newPassword !== confirmPassword) {
      setPwMsg("New passwords do not match");
      return;
    }
    setPwBusy(true);
    setPwMsg("");
    try {
      const result = await changeAdminPassword(session.username, oldPassword, newPassword);
      if (!result?.ok) {
        setPwMsg(result?.error || "Could not change password");
        return;
      }
      const next = { username: session.username, password: newPassword };
      saveSession(next);
      setSession(next);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg("Password updated");
    } catch (err) {
      setPwMsg(err instanceof Error ? err.message : "Could not change password");
    } finally {
      setPwBusy(false);
    }
  };

  const logout = () => {
    saveSession(null);
    setSession(null);
    setEntries([]);
  };

  if (!session) {
    return (
      <div className="min-h-[100dvh] bg-[linear-gradient(165deg,#eef2f7_0%,#f8fafc_45%,#d9e2ec_100%)] px-4 py-10">
        <div className="mx-auto w-full max-w-md rounded-[28px] border border-silver/50 bg-white/90 p-8 shadow-[0_30px_70px_-28px_rgba(40,55,75,0.4)] backdrop-blur">
          <p className="font-display text-[11px] font-semibold uppercase tracking-[0.4em] text-silver-deep">
            Gelli 40
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Admin</h1>
          <form onSubmit={onLogin} className="mt-8 space-y-5">
            <label className="block">
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-mist">
                Username
              </span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="mt-1.5 h-12 w-full border-b border-silver/55 bg-transparent px-1 font-serif text-lg outline-none focus:border-silver-deep"
              />
            </label>
            <label className="block">
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-mist">
                Password
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="mt-1.5 h-12 w-full border-b border-silver/55 bg-transparent px-1 font-serif text-lg outline-none focus:border-silver-deep"
              />
            </label>
            {loginError ? (
              <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-red-700">
                {loginError}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full border border-silver/60 bg-[linear-gradient(110deg,#ffffff,#c8d1dc_45%,#ffffff)] font-display text-[11px] font-bold uppercase tracking-[0.34em] text-ink shadow-[0_12px_28px_-14px_rgba(50,65,85,0.5)] disabled:opacity-70"
            >
              {loggingIn ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <Link
            to="/"
            className="mt-6 block text-center font-display text-[10px] font-semibold uppercase tracking-[0.3em] text-mist"
          >
            Back to site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[linear-gradient(180deg,#eef2f7_0%,#f7f8fa_40%,#e4ebf2_100%)] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-silver/40 pb-6">
          <div>
            <p className="font-display text-[11px] font-semibold uppercase tracking-[0.4em] text-silver-deep">
              Gelli 40 Admin
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Form entries
            </h1>
            <p className="mt-2 font-serif text-base text-mist">
              {entries.length} total · signed in as {session.username}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void refresh(session)}
              className="rounded-full border border-silver/55 bg-white/80 px-5 py-2.5 font-display text-[10px] font-bold uppercase tracking-[0.28em] text-ink"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-silver/55 bg-white/80 px-5 py-2.5 font-display text-[10px] font-bold uppercase tracking-[0.28em] text-ink"
            >
              Log out
            </button>
            <Link
              to="/"
              className="rounded-full border border-silver/55 bg-white/80 px-5 py-2.5 font-display text-[10px] font-bold uppercase tracking-[0.28em] text-ink"
            >
              Site
            </Link>
          </div>
        </header>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="rounded-[24px] border border-silver/45 bg-white/85 p-5 shadow-[0_20px_50px_-30px_rgba(40,55,75,0.45)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.28em] text-silver-deep">
                Guest details
              </h2>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, email, phone"
                className="h-10 w-full max-w-xs rounded-full border border-silver/50 bg-[#f7f8fa] px-4 font-serif text-sm outline-none focus:border-silver-deep sm:w-64"
              />
            </div>

            {loadingEntries ? (
              <p className="mt-8 font-serif italic text-mist">Loading…</p>
            ) : entriesError ? (
              <p className="mt-8 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-red-700">
                {entriesError}
              </p>
            ) : filtered.length === 0 ? (
              <p className="mt-8 font-serif italic text-mist">No entries yet.</p>
            ) : (
              <ul className="mt-5 divide-y divide-silver/30">
                {filtered.map((entry) => (
                  <li key={entry.id} className="py-4">
                    <p className="font-display text-lg font-semibold text-ink">{entry.name}</p>
                    <p className="mt-1 font-serif text-base text-mist">{entry.email}</p>
                    <p className="font-serif text-base text-mist">{entry.phone}</p>
                    <p className="mt-2 font-display text-[10px] uppercase tracking-[0.22em] text-silver-deep">
                      {formatWhen(entry.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-[24px] border border-silver/45 bg-white/85 p-5 shadow-[0_20px_50px_-30px_rgba(40,55,75,0.45)] sm:p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.28em] text-silver-deep">
              Change password
            </h2>
            <form onSubmit={onChangePassword} className="mt-5 space-y-4">
              <label className="block">
                <span className="font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-mist">
                  Current password
                </span>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="mt-1.5 h-11 w-full border-b border-silver/55 bg-transparent px-1 font-serif outline-none focus:border-silver-deep"
                />
              </label>
              <label className="block">
                <span className="font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-mist">
                  New password
                </span>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1.5 h-11 w-full border-b border-silver/55 bg-transparent px-1 font-serif outline-none focus:border-silver-deep"
                />
              </label>
              <label className="block">
                <span className="font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-mist">
                  Confirm new password
                </span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 h-11 w-full border-b border-silver/55 bg-transparent px-1 font-serif outline-none focus:border-silver-deep"
                />
              </label>
              {pwMsg ? (
                <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-silver-deep">
                  {pwMsg}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={pwBusy}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-silver/60 bg-[linear-gradient(110deg,#ffffff,#c8d1dc_45%,#ffffff)] font-display text-[10px] font-bold uppercase tracking-[0.3em] text-ink disabled:opacity-70"
              >
                {pwBusy ? "Updating…" : "Update password"}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
