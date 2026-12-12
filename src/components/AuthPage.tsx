import React, { useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { SEARLOK_LOGO_SRC } from "./NiguroLogo";

interface AuthPageProps {
  onBack: () => void;
  signedInUser: string | null;
  signedInEmail?: string | null;
  signedInPhoto?: string | null;
  emailVerified?: boolean;
  authLoading?: boolean;
  authError?: string | null;
  authNotice?: string | null;
  onClearAuthFeedback: () => void;
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (fullName: string, email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onRefreshVerification: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onQuickJump?: (target: "search" | "bhotu" | "nepse" | "patro" | "weather") => void;
}

type AuthMode = "signin" | "signup" | "forgot";

const AUTH_BANNER_ASSET = "/assets/aistudio/image_7d39953c_460cd2a4.jpg";

export const AuthPage: React.FC<AuthPageProps> = ({
  onBack,
  signedInUser,
  signedInEmail,
  signedInPhoto,
  emailVerified = true,
  authLoading = false,
  authError,
  authNotice,
  onClearAuthFeedback,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResetPassword,
  onResendVerification,
  onRefreshVerification,
  onSignOut,
  onQuickJump,
}) => {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    onClearAuthFeedback();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "signin") {
      await onEmailSignIn(email, password);
    } else if (mode === "signup") {
      await onEmailSignUp(fullName, email, password);
    } else {
      await onResetPassword(email);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#EAEFF6] dark:bg-[#0B0E14] text-[var(--ng-ink)] flex items-center justify-center p-3 sm:p-6 lg:p-10">
      <div className="relative w-full max-w-[1164px] rounded-[22px] overflow-hidden bg-white dark:bg-[var(--ng-card)] shadow-[0_28px_75px_-18px_rgba(15,23,42,0.18)] dark:shadow-[0_28px_72px_-18px_rgba(0,0,0,0.65)] grid grid-cols-1 lg:grid-cols-12 lg:h-[672px]">
        {/* Left Panel: Exact artwork slice [x: 90..672, y: 42..714] from user's image */}
        <section
          aria-label="SearLok — Nepal's First Search Engine"
          className="lg:col-span-6 relative overflow-hidden aspect-[582/672] lg:aspect-auto lg:h-full bg-[#F5F8FD] select-none"
        >
          <img
            src={AUTH_BANNER_ASSET}
            alt="SearLok — Nepal's First Search Engine: Search anything you want."
            loading="eager"
            decoding="sync"
            referrerPolicy="no-referrer"
            className="absolute max-w-none max-h-none pointer-events-none"
            style={{
              width: "230.9278%",
              height: "112.5%",
              left: "-15.4639%",
              top: "-6.25%",
            }}
          />

          {/* Subtle accessible click targets aligned over Web Search · PUNTE AI · Patro · NEPSE */}
          {onQuickJump && (
            <div
              className="absolute left-[7%] top-[61.5%] w-[46%] h-[5%] grid grid-cols-4 gap-1 z-10"
              aria-label="Quick feature shortcuts"
            >
              <button
                type="button"
                aria-label="Go to Web Search"
                onClick={() => {
                  onBack();
                  onQuickJump("search");
                }}
                className="w-full h-full cursor-pointer rounded"
              />
              <button
                type="button"
                aria-label="Open PUNTE AI"
                onClick={() => {
                  onBack();
                  onQuickJump("bhotu");
                }}
                className="w-full h-full cursor-pointer rounded"
              />
              <button
                type="button"
                aria-label="Open Nepali Patro"
                onClick={() => {
                  onBack();
                  onQuickJump("patro");
                }}
                className="w-full h-full cursor-pointer rounded"
              />
              <button
                type="button"
                aria-label="Open NEPSE Live"
                onClick={() => {
                  onBack();
                  onQuickJump("nepse");
                }}
                className="w-full h-full cursor-pointer rounded"
              />
            </div>
          )}
        </section>

        {/* Matching Right Edge Crimson Heritage Rail from user's image [x: 1235..1253, y: 42..714] */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-y-0 right-0 w-[16px] overflow-hidden z-20 pointer-events-none"
        >
          <img
            src={AUTH_BANNER_ASSET}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute max-w-none max-h-none pointer-events-none"
            style={{
              width: "7466.6667%",
              height: "112.5%",
              left: "-6861.1111%",
              top: "-6.25%",
            }}
          />
        </div>

        {/* Right Crisp Minimal Auth Form Panel */}
        <section className="lg:col-span-6 p-6 sm:p-10 lg:px-14 lg:py-9 sm:pr-[calc(2.5rem+16px)] lg:pr-[calc(3.5rem+16px)] flex flex-col justify-between bg-white dark:bg-[var(--ng-card)]">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-[var(--ng-sub)] hover:text-neutral-950 dark:hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer py-1.5 px-3 rounded-lg border border-neutral-200 dark:border-[var(--ng-line)] bg-white dark:bg-[var(--ng-fill)] hover:bg-neutral-50 dark:hover:bg-[var(--ng-fill-2)] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to SearLok</span>
            </button>
          </div>

          <div className="w-full max-w-[360px] mx-auto my-auto py-5 space-y-5">
            {/* Centered SearLok Logo + Greeting */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center gap-2">
                <img
                  src={SEARLOK_LOGO_SRC}
                  alt="SearLok"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover shadow-2xs"
                />
                <span className="font-ng-head text-[19px] font-extrabold tracking-tight text-neutral-950 dark:text-white">
                  Sear<span className="text-[#D1122F]">Lok</span>
                </span>
              </div>

              {signedInUser ? (
                <>
                  <h2 className="font-ng-head text-[24px] font-extrabold text-neutral-950 dark:text-white tracking-tight">
                    Your Account
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-[var(--ng-sub)] leading-relaxed max-w-[290px] mx-auto">
                    Your search history, weather city, and Discover preferences are connected.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="font-ng-head text-[24px] font-extrabold text-neutral-950 dark:text-white tracking-tight">
                    {mode === "signin"
                      ? "Welcome back!"
                      : mode === "signup"
                      ? "Create an account"
                      : "Reset password"}
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-[var(--ng-sub)] leading-relaxed max-w-[295px] mx-auto">
                    {mode === "signin"
                      ? "Search anything you want on Nepal’s first search engine. Sign in to continue."
                      : mode === "signup"
                      ? "Join Nepal’s first search engine to save searches and sync across devices."
                      : "Enter your email address and we’ll send a password reset link."}
                  </p>
                </>
              )}
            </div>

            {signedInUser ? (
              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-3.5 rounded-xl bg-[#F4F6F8] dark:bg-[var(--ng-fill)] p-4 border border-neutral-200/70 dark:border-[var(--ng-line)]">
                  {signedInPhoto ? (
                    <img
                      src={signedInPhoto}
                      alt={signedInUser}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-black/10 dark:border-white/10 shrink-0"
                    />
                  ) : (
                    <span className="w-11 h-11 rounded-full bg-[#D1122F]/12 text-[#D1122F] grid place-items-center shrink-0">
                      <User className="w-5 h-5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[var(--ng-ink-strong)] truncate">
                      {signedInUser}
                    </p>
                    {signedInEmail && (
                      <p className="text-xs text-[var(--ng-sub)] truncate">
                        {signedInEmail}
                      </p>
                    )}
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] font-medium">
                      {emailVerified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verified · Cloud Sync Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Verify email to activate sync</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {!emailVerified && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 space-y-2.5">
                    <p className="text-xs text-[var(--ng-ink)] leading-relaxed">
                      Click the verification link sent to{" "}
                      <strong>{signedInEmail}</strong> to enable cloud sync.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={authLoading}
                        onClick={onRefreshVerification}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D1122F] text-white text-xs font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>I’ve verified — Refresh</span>
                      </button>
                      <button
                        type="button"
                        disabled={authLoading}
                        onClick={onResendVerification}
                        className="px-3 py-1.5 rounded-lg bg-[#F4F6F8] dark:bg-[var(--ng-fill)] text-xs font-semibold text-[var(--ng-ink-strong)] hover:bg-neutral-200/70 dark:hover:bg-[var(--ng-fill-2)] cursor-pointer disabled:opacity-60 whitespace-nowrap"
                      >
                        Resend Email
                      </button>
                    </div>
                  </div>
                )}

                {authNotice && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 font-medium flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authNotice}</span>
                  </div>
                )}

                {authError && (
                  <div className="rounded-xl bg-[#D1122F]/10 border border-[#D1122F]/25 px-3.5 py-2.5 text-xs text-[#D1122F] font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onBack}
                    className="w-full h-11 rounded-xl bg-[#D1122F] hover:bg-[#B20D26] text-white text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Continue to SearLok
                  </button>
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={onSignOut}
                    className="w-full h-11 rounded-xl bg-[#F4F6F8] dark:bg-[var(--ng-fill)] hover:bg-neutral-200/75 dark:hover:bg-[var(--ng-fill-2)] text-[#D1122F] text-[13px] font-bold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {authLoading ? "Signing out..." : "Sign Out"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {mode !== "forgot" && (
                  <div
                    role="tablist"
                    aria-label="Authentication mode"
                    className="grid grid-cols-2 p-1 rounded-xl bg-[#F4F5F7] dark:bg-[var(--ng-fill)]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "signin"}
                      onClick={() => switchMode("signin")}
                      className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        mode === "signin"
                          ? "bg-[#D1122F] text-white shadow-xs"
                          : "text-neutral-700 dark:text-[var(--ng-sub)] hover:text-neutral-950 dark:hover:text-[var(--ng-ink-strong)]"
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "signup"}
                      onClick={() => switchMode("signup")}
                      className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        mode === "signup"
                          ? "bg-[#D1122F] text-white shadow-xs"
                          : "text-neutral-700 dark:text-[var(--ng-sub)] hover:text-neutral-950 dark:hover:text-[var(--ng-ink-strong)]"
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>
                )}

                {authNotice && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 font-medium flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authNotice}</span>
                  </div>
                )}

                {authError && (
                  <div className="rounded-xl bg-[#D1122F]/10 border border-[#D1122F]/25 px-3.5 py-2.5 text-xs text-[#D1122F] font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleFormSubmit} className="space-y-3">
                  {mode === "signup" && (
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      maxLength={120}
                      aria-label="Full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name"
                      className="w-full h-11 px-4 rounded-xl bg-[#F3F4F6] dark:bg-[var(--ng-fill)] border border-neutral-200/80 dark:border-[var(--ng-line)] focus:bg-white dark:focus:bg-[var(--ng-card)] focus:border-[#D1122F] text-[13px] text-[var(--ng-ink-strong)] placeholder:text-neutral-400 dark:placeholder:text-[var(--ng-faint)] outline-none transition-colors"
                    />
                  )}

                  <input
                    id="auth-email"
                    type="email"
                    required
                    maxLength={254}
                    aria-label="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full h-11 px-4 rounded-xl bg-[#F3F4F6] dark:bg-[var(--ng-fill)] border border-neutral-200/80 dark:border-[var(--ng-line)] focus:bg-white dark:focus:bg-[var(--ng-card)] focus:border-[#D1122F] text-[13px] text-[var(--ng-ink-strong)] placeholder:text-neutral-400 dark:placeholder:text-[var(--ng-faint)] outline-none transition-colors"
                  />

                  {mode !== "forgot" && (
                    <div className="space-y-1.5">
                      <div className="relative">
                        <input
                          id="auth-password"
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={6}
                          maxLength={128}
                          aria-label="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={mode === "signup" ? "Create password (min 6 chars)" : "Password"}
                          className="w-full h-11 pl-4 pr-11 rounded-xl bg-[#F3F4F6] dark:bg-[var(--ng-fill)] border border-neutral-200/80 dark:border-[var(--ng-line)] focus:bg-white dark:focus:bg-[var(--ng-card)] focus:border-[#D1122F] text-[13px] text-[var(--ng-ink-strong)] placeholder:text-neutral-400 dark:placeholder:text-[var(--ng-faint)] outline-none transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="w-9 h-9 rounded-lg grid place-items-center text-neutral-400 hover:text-[var(--ng-ink-strong)] absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {mode === "signin" && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => switchMode("forgot")}
                            className="text-[11px] font-semibold text-[#D1122F] hover:underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full h-11 rounded-xl bg-[#D1122F] hover:bg-[#B20D26] text-white text-[13px] font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                      {mode === "signin"
                        ? "Login"
                        : mode === "signup"
                        ? "Create Account"
                        : "Send Reset Link"}
                    </span>
                  </button>
                </form>

                <div className="text-center text-xs text-neutral-500 dark:text-[var(--ng-sub)]">
                  {mode === "signin" ? (
                    <>
                      Don’t have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className="font-bold text-[#D1122F] hover:underline cursor-pointer"
                      >
                        Sign Up
                      </button>
                    </>
                  ) : mode === "signup" ? (
                    <>
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className="font-bold text-[#D1122F] hover:underline cursor-pointer"
                      >
                        Sign In
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => switchMode("signin")}
                      className="font-bold text-[#D1122F] hover:underline cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  )}
                </div>

                {mode !== "forgot" && (
                  <div className="space-y-3 pt-0.5">
                    <div className="relative flex items-center">
                      <div className="flex-grow border-t border-neutral-200 dark:border-[var(--ng-line)]" />
                      <span className="shrink-0 mx-3 text-[11px] text-neutral-400 dark:text-[var(--ng-faint)]">
                        Or continue with
                      </span>
                      <div className="flex-grow border-t border-neutral-200 dark:border-[var(--ng-line)]" />
                    </div>

                    <div className="flex justify-center">
                      <button
                        type="button"
                        disabled={authLoading}
                        onClick={onGoogleSignIn}
                        className="inline-flex items-center justify-center gap-2.5 h-10 px-6 rounded-xl bg-white dark:bg-[var(--ng-fill)] hover:bg-neutral-50 dark:hover:bg-[var(--ng-fill-2)] border border-neutral-200 dark:border-[var(--ng-line)] text-xs font-bold text-neutral-800 dark:text-[var(--ng-ink-strong)] shadow-2xs transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                      >
                        {authLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin text-[#D1122F]" />
                        ) : (
                          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                            <path
                              fill="#EA4335"
                              d="M12 5.04c1.64 0 3.12.56 4.28 1.66l3.21-3.21C17.55 1.68 14.98.6 12 .6 7.45.6 3.53 3.21 1.64 7.01l3.74 2.9C6.26 7.22 8.9 5.04 12 5.04z"
                            />
                            <path
                              fill="#4285F4"
                              d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.17-2 3.71-4.95 3.71-8.7z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.38 14.09A6.96 6.96 0 0 1 5 12c0-.73.13-1.43.36-2.09L1.64 7.01A11.37 11.37 0 0 0 .4 12c0 1.84.44 3.58 1.24 5.09l3.74-3z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 23.4c3.24 0 5.95-1.07 7.94-2.91l-3.71-2.88c-1.08.72-2.45 1.15-4.23 1.15-3.1 0-5.74-2.18-6.62-5.09l-3.74 2.9C3.53 20.79 7.45 23.4 12 23.4z"
                            />
                          </svg>
                        )}
                        <span>Continue with Google</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="text-center text-[11px] text-neutral-400 dark:text-[var(--ng-faint)]">
            SearLok Account · Nepal’s First Search Engine
          </div>
        </section>
      </div>
    </div>
  );
};
