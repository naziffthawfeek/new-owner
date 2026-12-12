import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { safeReturnTo } from "@/lib/authReturnTo";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { canRemoveMfaFactor } from "@/lib/accountMigrationSecurity";

export default function Mfa() {
  const { user } = useAuth();
  const returnTo = safeReturnTo();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [factors, setFactors] = useState([]);
  const [factorId, setFactorId] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [code, setCode] = useState("");
  const [enrollment, setEnrollment] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loadFactors = async () => {
    const { data, error: factorError } = await supabase.auth.mfa.listFactors();
    if (factorError) throw factorError;
    const totpFactors = (data?.totp || data?.all || []).filter(
      (factor) => factor.factor_type === "totp" && factor.status === "verified"
    );
    setFactors(totpFactors);
    return totpFactors;
  };

  const startChallenge = async (totpFactor) => {
    if (!totpFactor) return;
    const { data, error: challengeError } = await supabase.auth.mfa.challenge({
      factorId: totpFactor.id,
    });
    if (challengeError) throw challengeError;
    setFactorId(totpFactor.id);
    setChallengeId(data.id);
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data?.session) {
          setSignedIn(false);
          return;
        }
        setSignedIn(true);
        const totpFactors = await loadFactors();
        const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aal?.currentLevel === "aal1" && totpFactors.length) {
          await startChallenge(totpFactors[0]);
        }
      } catch (err) {
        setError(err.message || "Could not load MFA settings.");
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, []);

  const signIn = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      setSignedIn(true);
      const totpFactors = await loadFactors();
      if (totpFactors.length) await startChallenge(totpFactors[0]);
    } catch (err) {
      setError(err.message || "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const verify = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code,
      });
      if (verifyError) throw verifyError;
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "Invalid verification code.");
    } finally {
      setLoading(false);
    }
  };

  const beginEnrollment = async () => {
    setError("");
    setLoading(true);
    try {
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Authenticator app",
      });
      if (enrollError) throw enrollError;
      setEnrollment(data);
    } catch (err) {
      setError(err.message || "Could not start TOTP enrolment.");
    } finally {
      setLoading(false);
    }
  };

  const confirmEnrollment = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
        factorId: enrollment.id,
      });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: enrollment.id,
        challengeId: challenge.id,
        code,
      });
      if (verifyError) throw verifyError;
      setEnrollment(null);
      setCode("");
      await loadFactors();
      setError("");
    } catch (err) {
      setError(err.message || "Could not verify authenticator.");
    } finally {
      setLoading(false);
    }
  };

  const unenroll = async (factor) => {
    setError("");
    setLoading(true);
    try {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel !== "aal2") {
        throw new Error("Complete MFA verification before making recovery changes.");
      }
      const canRemove = canRemoveMfaFactor({
        accountEmail: user?.email,
        accountRole: user?.role,
        assuranceLevel: aal?.currentLevel,
      });
      if (!canRemove) {
        throw new Error("This authenticator can only be removed through an approved recovery workflow.");
      }
      const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
      if (unenrollError) throw unenrollError;
      await loadFactors();
      setChallengeId("");
    } catch (err) {
      setError(err.message || "Could not remove authenticator.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AuthLayout icon={ShieldCheck} title="Two-factor authentication" subtitle="Please wait">
        <div className="flex justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>
      </AuthLayout>
    );
  }

  if (!signedIn) {
    return (
      <AuthLayout icon={ShieldCheck} title="Two-factor authentication" subtitle="Sign in to continue">
        {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
        <form onSubmit={signIn} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mfa-email">Email</Label>
            <Input id="mfa-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mfa-password">Password</Label>
            <Input id="mfa-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </div>
          <Button type="submit" className="w-full h-12">Continue</Button>
        </form>
      </AuthLayout>
    );
  }

  if (challengeId) {
    return (
      <AuthLayout icon={ShieldCheck} title="Verify your identity" subtitle="Enter the code from your authenticator app">
        {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
        <form onSubmit={verify} className="space-y-4">
          <Input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric" autoComplete="one-time-code" placeholder="000000" className="h-12 text-center text-lg tracking-widest" />
          <Button type="submit" className="w-full h-12" disabled={code.length !== 6}>Verify</Button>
        </form>
      </AuthLayout>
    );
  }

  if (enrollment) {
    const totp = enrollment.totp;
    return (
      <AuthLayout icon={ShieldCheck} title="Set up authenticator" subtitle="Scan the QR code or enter the setup key">
        {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
        {totp?.qr_code && <div className="flex justify-center"><img src={totp.qr_code} alt="TOTP QR code" className="h-48 w-48 rounded bg-white p-2" /></div>}
        {totp?.secret && <p className="mt-3 text-center break-all font-mono text-sm">{totp.secret}</p>}
        <form onSubmit={confirmEnrollment} className="mt-4 space-y-4">
          <Input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric" autoComplete="one-time-code" placeholder="000000" className="h-12 text-center text-lg tracking-widest" />
          <Button type="submit" className="w-full h-12" disabled={code.length !== 6}>Verify and enable</Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={ShieldCheck} title="Two-factor authentication" subtitle="Manage your TOTP authenticator">
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      {factors.length === 0 ? (
        <Button className="w-full h-12" onClick={beginEnrollment}>Set up authenticator app</Button>
      ) : (
        <div className="space-y-3">
          {factors.map((factor) => (
            <div key={factor.id} className="flex items-center justify-between rounded-lg border p-3">
              <span className="text-sm">{factor.friendly_name || "Authenticator app"}</span>
              {canRemoveMfaFactor({
                accountEmail: user?.email,
                accountRole: user?.role,
                assuranceLevel: "aal2",
              }) ? (
                <Button variant="outline" size="sm" onClick={() => unenroll(factor)}>Remove</Button>
              ) : (
                <span className="text-[11px] text-muted-foreground">Protected recovery required</span>
              )}
            </div>
          ))}
          <Button variant="outline" className="w-full h-12" onClick={() => window.location.href = returnTo}>Done</Button>
        </div>
      )}
    </AuthLayout>
  );
}
