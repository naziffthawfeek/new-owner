import { Outlet } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { getProtectedRouteDecision } from '@/lib/routeAccess';

const DefaultFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

export default function ProtectedRoute({ fallback = <DefaultFallback />, unauthenticatedElement }) {
  const { isAuthenticated, isLoadingAuth, authChecked, authError } = useAuth();
  const decision = getProtectedRouteDecision({
    isAuthenticated,
    isLoadingAuth,
    authChecked,
    authError,
  });

  if (decision === "loading") return fallback;

  if (decision === "user_not_registered") return <UserNotRegisteredError />;
  if (decision === "redirect") return unauthenticatedElement;

  return <Outlet />;
}
