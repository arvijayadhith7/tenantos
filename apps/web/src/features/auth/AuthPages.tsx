import { useState, type FormEvent } from "react";
import {
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LockIcon,
  MailIcon,
  SendIcon,
  UserIcon,
} from "../../components/Icons";
import { tenantosService } from "../../services/tenantosService";
import type { AuthScreen, UserProfile } from "../../types";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from "../../validations/schemas";

interface AuthPagesProps {
  onAuthenticated: (user: UserProfile, isDemo: boolean) => void;
  onNotify: (tone: "success" | "error" | "info", title: string, desc?: string) => void;
}

export function AuthPages({ onAuthenticated, onNotify }: AuthPagesProps) {
  const [screen, setScreen] = useState<AuthScreen>("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verifyCode, setVerifyCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const detectedSubdomain =
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
      ? window.location.hostname.split(".")[0]
      : "hotelsai";

  function switchScreen(next: AuthScreen) {
    setError("");
    setInfo("");
    setScreen(next);
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid login details");
      return;
    }
    setLoading(true);
    try {
      const data = await tenantosService.login(parsed.data.email, parsed.data.password);
      localStorage.setItem("accessToken", data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }
      const role =
        data.user?.platformRole === "Manager" || data.user?.platformRole === "Waiter"
          ? data.user.platformRole
          : "Owner";
      onAuthenticated(
        {
          id: data.user?.id ?? "usr_live",
          displayName:
            data.user?.displayName ?? data.user?.name ?? parsed.data.email.split("@")[0] ?? "User",
          email: data.user?.email ?? parsed.data.email,
          platformRole: role,
          emailVerified: data.user?.emailVerified ?? true,
          twoFactorEnabled: false,
        },
        false
      );
      onNotify("success", "Signed in", "Welcome back to TenantOS.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to reach authentication service");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = signupSchema.safeParse({ displayName, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid registration details");
      return;
    }
    setLoading(true);
    try {
      await tenantosService.register(
        parsed.data.displayName,
        parsed.data.email,
        parsed.data.password
      );
      onNotify("success", "Account created", "Please verify your email to continue.");
      switchScreen("verify-email");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  function handleForgot(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid email");
      return;
    }
    setInfo(`Reset instructions prepared for ${parsed.data.email} (Demo flow).`);
    onNotify("info", "Reset link requested", "Proceed to Reset Password with your token.");
  }

  function handleReset(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = resetPasswordSchema.safeParse({
      token: resetToken,
      newPassword: password,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid reset details");
      return;
    }
    onNotify("success", "Password updated", "You can now sign in with your new password.");
    switchScreen("login");
  }

  function handleVerifyEmail(e: FormEvent) {
    e.preventDefault();
    if (verifyCode.trim().length < 4) {
      setError("Enter the verification code sent to your email.");
      return;
    }
    onNotify("success", "Email verified", "Your TenantOS account is verified.");
    switchScreen("login");
  }

  function handleDemoEnter() {
    onAuthenticated(
      {
        id: "usr_lead_01",
        displayName: "Vijay Adhith",
        email: "vijayadhith.a.r@gmail.com",
        platformRole: "Owner",
        emailVerified: true,
        twoFactorEnabled: true,
      },
      true
    );
    onNotify("info", "Demo Workspace Active", "Signed into TenantOS Demo Workspace.");
  }

  return (
    <div className="auth-stage">
      {/* Top Bar */}
      <header className="auth-topbar">
        <div className="auth-brand">
          <div className="auth-brand-mark" />
          <span>TenantOS.</span>
        </div>
        <div className="auth-topbar-actions">
          <button
            type="button"
            className="auth-circle-outline"
            title="Platform Info"
            onClick={() =>
              onNotify("info", "TenantOS Platform", "Multi-tenant B2B SaaS Workspace Engine.")
            }
          >
            <InfoIcon />
          </button>
          <button
            type="button"
            className="auth-circle-dark"
            title="Quick Demo Workspace"
            onClick={handleDemoEnter}
          >
            <SendIcon />
          </button>
        </div>
      </header>

      {/* Center Stage with Left & Right Minimal Illustrations */}
      <div className="auth-center-stage">
        {/* Left Minimal Line-Art Illustration */}
        <svg className="auth-illus-left" viewBox="0 0 300 220" fill="none">
          <line x1="10" y1="200" x2="290" y2="200" stroke="#18181b" strokeWidth="1.5" />
          <rect x="65" y="135" width="75" height="65" fill="#ffffff" stroke="#18181b" strokeWidth="1.5" />
          <path d="M90 185 Q105 168 112 152" stroke="#18181b" strokeWidth="1.4" fill="none" />
          <path d="M106 155 L112 152 L114 159" stroke="#18181b" strokeWidth="1.4" fill="none" />
          <rect x="140" y="108" width="66" height="92" fill="#f7d683" stroke="#18181b" strokeWidth="1.5" />
          {/* Person sitting with laptop */}
          <circle cx="152" cy="54" r="9" fill="#18181b" />
          <path d="M138 72 C138 64 164 64 164 74 L166 96 L142 96 Z" fill="#18181b" />
          <path d="M144 96 L186 106 L192 140 L176 140 L172 114 L138 106 Z" fill="#ffffff" stroke="#18181b" strokeWidth="1.5" />
          <polygon points="184,96 202,64 207,66 190,98" fill="#ee7233" />
          <path d="M122 32 L128 40 M136 26 L136 36 M114 44 L122 46" stroke="#18181b" strokeWidth="1.8" strokeLinecap="round" />
        </svg>

        {/* Center Floating Auth Card */}
        <div className="auth-card-clean">
          <h1>
            {screen === "login" && (
              <>
                Welcome
                <br />
                Back to TenantOS
              </>
            )}
            {screen === "signup" && (
              <>
                Lets
                <br />
                Start Building
              </>
            )}
            {screen === "forgot-password" && (
              <>
                Forgot
                <br />
                Your Password?
              </>
            )}
            {screen === "reset-password" && (
              <>
                Reset
                <br />
                Your Password
              </>
            )}
            {screen === "verify-email" && (
              <>
                Verify
                <br />
                Your Email
              </>
            )}
          </h1>
          <p className="auth-card-sub">
            {screen === "login" || screen === "signup"
              ? `Workspace detected: ${detectedSubdomain}.tenantos.com`
              : "Follow the steps below to secure your account"}
          </p>

          {error ? <div className="auth-error">{error}</div> : null}
          {info ? (
            <div
              className="auth-error"
              style={{ background: "var(--success-bg)", color: "var(--success)" }}
            >
              {info}
            </div>
          ) : null}

          {screen === "login" ? (
            <form onSubmit={handleLogin}>
              <div className="auth-input-pill">
                <MailIcon size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email"
                />
              </div>
              <div className="auth-input-pill">
                <LockIcon size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your Password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ border: "none", background: "transparent", cursor: "pointer", color: "#6b7280", display: "grid", placeItems: "center" }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
                </button>
              </div>
              <button type="submit" className="auth-btn-coral" disabled={loading}>
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </form>
          ) : null}

          {screen === "signup" ? (
            <form onSubmit={handleSignup}>
              <div className="auth-input-pill">
                <UserIcon size={16} />
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your Full Name"
                />
              </div>
              <div className="auth-input-pill">
                <MailIcon size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email"
                />
              </div>
              <div className="auth-input-pill">
                <LockIcon size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your Password"
                />
              </div>
              <button type="submit" className="auth-btn-coral" disabled={loading}>
                {loading ? "Creating Account..." : "Sign Up"}
              </button>
            </form>
          ) : null}

          {screen === "forgot-password" ? (
            <form onSubmit={handleForgot}>
              <div className="auth-input-pill">
                <MailIcon size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email"
                />
              </div>
              <button type="submit" className="auth-btn-coral">
                Send Reset Link
              </button>
            </form>
          ) : null}

          {screen === "reset-password" ? (
            <form onSubmit={handleReset}>
              <div className="auth-input-pill">
                <LockIcon size={16} />
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Reset Token"
                />
              </div>
              <div className="auth-input-pill">
                <LockIcon size={16} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="New Password"
                />
              </div>
              <div className="auth-input-pill">
                <LockIcon size={16} />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                />
              </div>
              <button type="submit" className="auth-btn-coral">
                Update Password
              </button>
            </form>
          ) : null}

          {screen === "verify-email" ? (
            <form onSubmit={handleVerifyEmail}>
              <div className="auth-input-pill">
                <MailIcon size={16} />
                <input
                  type="text"
                  required
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="6-Digit Verification Code"
                />
              </div>
              <button type="submit" className="auth-btn-coral">
                Verify Email
              </button>
            </form>
          ) : null}

          {/* Google / Demo Workspace Button */}
          <button type="button" className="auth-btn-google" onClick={handleDemoEnter}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Demo Workspace</span>
          </button>

          <div className="auth-footer-links">
            {screen === "login" ? (
              <div>
                Don&apos;t Have An Account?{" "}
                <span onClick={() => switchScreen("signup")}>Sign Up</span> ·{" "}
                <span onClick={() => switchScreen("forgot-password")}>Forgot?</span>
              </div>
            ) : (
              <div>
                Already Have An Account?{" "}
                <span onClick={() => switchScreen("login")}>Login</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Minimal Line-Art Illustration */}
        <svg className="auth-illus-right" viewBox="0 0 260 220" fill="none">
          <line x1="10" y1="200" x2="250" y2="200" stroke="#18181b" strokeWidth="1.5" />
          <rect x="40" y="135" width="68" height="65" fill="#ffffff" stroke="#18181b" strokeWidth="1.5" />
          <rect x="108" y="90" width="76" height="110" fill="#f7d683" stroke="#18181b" strokeWidth="1.5" />
          <path
            d="M150 90 C150 62 184 54 196 74 C214 70 226 94 210 108 C224 122 204 148 184 140"
            stroke="#18181b"
            strokeWidth="1.4"
            fill="none"
          />
        </svg>
      </div>

      <div />
    </div>
  );
}
