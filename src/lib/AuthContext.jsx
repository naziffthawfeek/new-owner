import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';

/**
 * @typedef {{
 *   id:string,email?:string,full_name?:string,display_name?:string,username?:string,phone?:string,location?:string,bio?:string,avatar_url?:string,contact_preference?:string,role?:string,created_date?:string
 * }} AuthUser
 */
/** @typedef {{user:AuthUser|null,isAuthenticated:boolean,isLoadingAuth:boolean,isLoadingPublicSettings:boolean,authError:unknown,appPublicSettings:unknown,authChecked:boolean,logout:(shouldRedirect?:boolean)=>void,navigateToLogin:()=>void,checkUserAuth:()=>Promise<void>,checkAppState:()=>Promise<void>}} AuthContextValue */
const AuthContext = createContext(/** @type {AuthContextValue|null} */(null));

export const AuthProvider = ({ children }) => {
  /** @typedef {{id:string,email?:string,full_name?:string,display_name?:string,username?:string,phone?:string,location?:string,bio?:string,avatar_url?:string,contact_preference?:string,role?:string,created_date?:string}} AuthUser */
  /** @type {[AuthUser|null, React.Dispatch<React.SetStateAction<AuthUser|null>>]} */
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [appPublicSettings, setAppPublicSettings] = useState(null); // Contains only { id, public_settings }
  const appliedUserId = useRef(null);
  const authLoadSequence = useRef(0);

  useEffect(() => {
    let active = true;

    void checkAppState();

    const restoreSession = async () => {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (!active) return;
      if (sessionError) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoadingAuth(false);
        setAuthChecked(true);
        setAuthError({
          type: 'auth_required',
          message: 'Authentication session could not be restored',
        });
        return;
      }
      await loadSession(sessionData?.session);
    };

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        appliedUserId.current = null;
        setUser(null);
        setIsAuthenticated(false);
        setAuthError(null);
        setIsLoadingAuth(false);
        setAuthChecked(true);
        return;
      }
      if (event === 'TOKEN_REFRESHED') return;
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        queueMicrotask(() => {
          if (active) void loadSession(session, event === 'USER_UPDATED');
        });
      }
    });

    void restoreSession();

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkAppState = async () => {
    try {
      setIsLoadingPublicSettings(true);
      setAuthError(null);
      
      try {
        const { data: publicSettings, error: settingsError } = await supabase
          .from("platform_settings")
          .select("*")
          .eq("key", "site")
          .maybeSingle();
        if (settingsError) throw settingsError;
        setAppPublicSettings(publicSettings ? { id: publicSettings.id, public_settings: publicSettings } : null);
        setIsLoadingPublicSettings(false);
      } catch (appError) {
        console.error('App state check failed:', appError);
        
        // Handle app-level errors
        setAuthError({
          type: 'unknown',
          message: appError.message || 'Failed to load app'
        });
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      setAuthError({
        type: 'unknown',
        message: error.message || 'An unexpected error occurred'
      });
      setIsLoadingPublicSettings(false);
      setIsLoadingAuth(false);
    }
  };

  const loadSession = async (session, force = false) => {
    if (!session) {
      appliedUserId.current = null;
      setUser(null);
      setIsAuthenticated(false);
      setAuthError(null);
      setAuthChecked(true);
      setIsLoadingAuth(false);
      return;
    }

    const sessionUserId = session.user.id;
    if (!force && appliedUserId.current === sessionUserId) {
      setIsLoadingAuth(false);
      setAuthChecked(true);
      return;
    }

    const loadSequence = ++authLoadSequence.current;
    appliedUserId.current = sessionUserId;
    setIsLoadingAuth(true);
    setAuthError(null);

    try {
      const [{ data: profile, error: profileError }, { data: isAdmin }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", sessionUserId).maybeSingle(),
        supabase.rpc("is_admin"),
      ]);
      if (profileError) throw profileError;
      if (loadSequence !== authLoadSequence.current) return;
      setUser({
        id: session.user.id,
        email: session.user.email,
        full_name: profile?.full_name || session.user.user_metadata?.full_name || "",
        role: isAdmin ? "admin" : "user",
        ...(profile || {}),
      });
      setIsAuthenticated(true);
      setIsLoadingAuth(false);
      setAuthChecked(true);
    } catch (error) {
      if (loadSequence !== authLoadSequence.current) return;
      console.error('User auth check failed:', error);
      appliedUserId.current = null;
      setIsLoadingAuth(false);
      setIsAuthenticated(false);
      setAuthChecked(true);

      if (error.status === 401 || error.status === 403) {
        setAuthError({
          type: 'auth_required',
          message: 'Authentication required'
        });
      } else {
        setAuthError({
          type: 'unknown',
          message: error.message || 'Authentication could not be restored'
        });
      }
    }
  };

  const checkUserAuth = async () => {
    setIsLoadingAuth(true);
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      appliedUserId.current = null;
      setUser(null);
      setIsAuthenticated(false);
      setAuthError({
        type: 'auth_required',
        message: 'Authentication session could not be restored',
      });
      setAuthChecked(true);
      setIsLoadingAuth(false);
      return;
    }
    await loadSession(sessionData?.session);
  };

  const logout = async (shouldRedirect = true) => {
    appliedUserId.current = null;
    setUser(null);
    setIsAuthenticated(false);
    setAuthError(null);
    setAuthChecked(true);
    setIsLoadingAuth(false);
    try {
      await supabase.auth.signOut();
    } finally {
      if (shouldRedirect) window.location.href = "/";
    }
  };

  const navigateToLogin = () => {
    const nextUrl = `${window.location.pathname}${window.location.search}`;
    window.location.href = `/login?returnTo=${encodeURIComponent(nextUrl)}`;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      authChecked,
      logout,
      navigateToLogin,
      checkUserAuth,
      checkAppState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
