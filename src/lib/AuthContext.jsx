import React, { createContext, useState, useContext, useEffect } from 'react';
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

  useEffect(() => {
    checkAppState();
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoadingAuth(false);
        setAuthChecked(true);
        return;
      }
      checkUserAuth();
    });
    return () => authListener.subscription.unsubscribe();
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
        await checkUserAuth();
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

  const checkUserAuth = async () => {
    try {
      // Now check if the user is authenticated
      setIsLoadingAuth(true);
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const session = sessionData?.session;
      if (!session) {
        setUser(null);
        setIsAuthenticated(false);
        setAuthChecked(true);
        setIsLoadingAuth(false);
        return;
      }
      const userId = session.user.id;
      const [{ data: profile, error: profileError }, { data: isAdmin }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.rpc("is_admin"),
      ]);
      if (profileError) throw profileError;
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
      console.error('User auth check failed:', error);
      setIsLoadingAuth(false);
      setIsAuthenticated(false);
      setAuthChecked(true);
      
      // If user auth fails, it might be an expired token
      if (error.status === 401 || error.status === 403) {
        setAuthError({
          type: 'auth_required',
          message: 'Authentication required'
        });
      }
    }
  };

  const logout = (shouldRedirect = true) => {
    setUser(null);
    setIsAuthenticated(false);
    supabase.auth.signOut().finally(() => {
      if (shouldRedirect) window.location.href = "/";
    });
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
