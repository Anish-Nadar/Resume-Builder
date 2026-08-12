import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Register() {
  const { user, login } = useAuth();

  const handleStartDemo = async () => {
    if (login) await login();
  };

  return (
    <div className="flex w-full flex-col min-h-screen bg-black relative overflow-hidden items-center justify-center">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,0,0,0.92)_0%,_rgba(0,0,0,0.7)_50%,_transparent_100%)]" />
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-black to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-gradient-to-t from-black to-transparent" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-12 w-full max-w-md mx-auto">
        <div className="w-full rounded-2xl border border-border bg-card shadow-2xl p-8">
          <div className="flex flex-col items-center mb-6">
            <img src="/speed.png" alt="careerpilot" className="w-14 h-14 object-contain mb-3" />
            <h1 className="text-2xl font-bold text-foreground">Get started with careerpilot</h1>
            <p className="text-sm text-muted-foreground mt-1 text-center">
              Resume analysis, AI suggestions, job matching, and mock interviews — all in one place.
            </p>
          </div>

          {user ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-primary/10 border border-primary/20 p-4 text-sm text-primary font-medium">
                <span className="font-bold">✓</span> You are signed in as <span className="font-bold">{user.email}</span>
              </div>
              <Link
                to="/dashboard"
                className="w-full flex justify-center items-center px-5 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-all"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-muted/50 border border-border p-4 text-xs text-muted-foreground">
                <p className="font-bold text-foreground mb-1">🎓 Local Demo Mode</p>
                <p>
                  Registration is simplified for this college demonstration.
                  You'll start as a local demo user without creating an external account.
                </p>
              </div>
              <button
                onClick={handleStartDemo}
                className="w-full flex justify-center items-center px-5 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-all"
              >
                Start Demo
              </button>
              <Link
                to="/"
                className="w-full flex justify-center items-center px-5 py-3 border border-border text-foreground rounded-xl text-sm font-bold hover:bg-muted/50 transition-all"
              >
                Back to Home
              </Link>
              <p className="text-center text-xs text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="text-primary font-semibold hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}