import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthPage() {
  const { session, loginUser, registerUser, logoutUser, navigate } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login state
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Register state
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Please enter your Email or Student ID.');
      return;
    }
    if (!loginPassword) {
      setErrorMsg('Please enter your password.');
      return;
    }

    const res = loginUser(identifier, loginPassword);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setSuccessMsg(res.message);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (fullName.trim().length < 2) {
      setErrorMsg('Full Name must be at least 2 characters.');
      return;
    }
    if (studentId.trim().length < 3) {
      setErrorMsg('Please enter a valid Student ID (e.g. STU-2026-0412).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setErrorMsg('Password and Confirm Password do not match.');
      return;
    }

    const res = registerUser({
      fullName,
      studentId,
      email,
      password: regPassword,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setSuccessMsg('Account registered and signed in.');
  };

  const fillDemoAccount = () => {
    setMode('login');
    setIdentifier('aarav.sharma@campus.edu');
    setLoginPassword('Library@2026');
    setErrorMsg('');
  };

  if (session) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-emerald-500/30 bg-[#171717] p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">
            Signed In as {session.fullName}
          </h1>
          <p className="mt-1 font-mono text-xs text-[#FF8C00]">
            {session.studentId} · {session.email}
          </p>
          <p className="mt-3 text-sm text-[#BDBDBD]">
            Your details will automatically pre-fill when opening the Policy
            Checker.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('checker')}
              className="rounded-lg bg-[#FF8C00] px-5 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#ff9e26]"
            >
              Go to Policy Checker
            </button>
            <button
              type="button"
              onClick={logoutUser}
              className="rounded-lg border border-white/20 bg-[#0B0B0B] px-5 py-2.5 text-sm font-semibold text-white hover:border-[#FF8C00]"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-8">
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold text-white">
            {mode === 'login' ? 'Library Account Sign In' : 'Create Student Account'}
          </h1>
          <p className="mt-1.5 text-xs text-[#BDBDBD]">
            Demonstration authentication stored locally in your browser via
            localStorage (not intended as production security).
          </p>
        </div>

        {/* Mode Switch Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#0B0B0B] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-[#FF8C00] text-[#0B0B0B]'
                : 'text-[#BDBDBD] hover:text-white'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'register'
                ? 'bg-[#FF8C00] text-[#0B0B0B]'
                : 'text-[#BDBDBD] hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {/* Error / Success Alerts */}
        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Login Form */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Email or Student ID
              </label>
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="aarav.sharma@campus.edu or STU-2026-0412"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showLoginPw ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 pr-10 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPw((p) => !p)}
                  aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#BDBDBD] hover:text-white"
                >
                  {showLoginPw ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF8C00] px-4 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#ff9e26]"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>

            <div className="border-t border-white/10 pt-4 text-center">
              <button
                type="button"
                onClick={fillDemoAccount}
                className="text-xs font-medium text-[#FF8C00] hover:underline"
              >
                Use Demo Account (aarav.sharma@campus.edu)
              </button>
            </div>
          </form>
        ) : (
          /* Registration Form */
          <form
            onSubmit={handleRegisterSubmit}
            noValidate
            className="mt-5 space-y-4"
          >
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Full Name
              </label>
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Iyer"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-student-id"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Student ID
              </label>
              <input
                id="reg-student-id"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. STU-2026-0845"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm font-mono text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ananya@campus.edu"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Password (min. 6 characters)
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-password"
                  type={showRegPw ? 'text' : 'password'}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create password"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 pr-10 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPw((p) => !p)}
                  aria-label={showRegPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#BDBDBD] hover:text-white"
                >
                  {showRegPw ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Confirm Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-confirm-password"
                  type={showConfirmPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 pr-10 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((p) => !p)}
                  aria-label={
                    showConfirmPw
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#BDBDBD] hover:text-white"
                >
                  {showConfirmPw ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF8C00] px-4 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#ff9e26]"
            >
              <UserPlus className="h-4 w-4" />
              Create Account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
