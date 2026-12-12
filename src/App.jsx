import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import PublicLayout from '@/components/layout/PublicLayout';
import DashboardLayout from '@/components/layout/DashboardLayout';
import HomeGate from '@/pages/HomeGate';
import Explore from '@/pages/Explore';
import BusinessDetail from '@/pages/BusinessDetail';
import Categories from '@/pages/Categories';
import HowItWorks from '@/pages/HowItWorks';
import About from '@/pages/About';
import Help from '@/pages/Help';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';
import ListBusiness from '@/pages/ListBusiness';
import ListInvestment from '@/pages/ListInvestment';
import InvestmentDetail from '@/pages/InvestmentDetail';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminSettings from '@/pages/admin/AdminSettings';
import Overview from '@/pages/dashboard/Overview';
import MyListings from '@/pages/dashboard/MyListings';
import SavedBusinesses from '@/pages/dashboard/SavedBusinesses';
import Inquiries from '@/pages/dashboard/Inquiries';
import Investments from '@/pages/dashboard/Investments';
import InquiryDetail from '@/pages/dashboard/InquiryDetail';
import AccountSettings from '@/pages/dashboard/AccountSettings';
import Profile from '@/pages/Profile';
import ProfileEdit from '@/pages/ProfileEdit';
import PublicProfile from '@/pages/PublicProfile';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Mfa from '@/pages/Mfa';

const LoginRedirect = () => {
  const location = useLocation();
  const returnTo = `${location.pathname}${location.search}`;
  return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError && authError.type === 'user_not_registered') {
    return <UserNotRegisteredError />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />

      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomeGate />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/about" element={<About />} />
        <Route path="/help" element={<Help />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
      </Route>

      <Route element={<ProtectedRoute unauthenticatedElement={<LoginRedirect />} />}>
        <Route element={<PublicLayout />}>
          <Route path="/explore" element={<Explore />} />
          <Route path="/business/:id" element={<BusinessDetail />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/u/:username" element={<PublicProfile />} />
          <Route path="/list-business" element={<ListBusiness />} />
          <Route path="/list-investment" element={<ListInvestment />} />
          <Route path="/investments/:id" element={<InvestmentDetail />} />
        </Route>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Overview />} />
          <Route path="/dashboard/listings" element={<MyListings />} />
          <Route path="/dashboard/saved" element={<SavedBusinesses />} />
          <Route path="/dashboard/investments" element={<Investments />} />
          <Route path="/dashboard/inquiries" element={<Inquiries />} />
          <Route path="/dashboard/inquiries/:id" element={<InquiryDetail />} />
          <Route path="/dashboard/settings" element={<AccountSettings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/edit" element={<ProfileEdit />} />
        </Route>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App