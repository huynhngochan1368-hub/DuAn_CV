import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Wallet,
  Upload,
  Download,
  RotateCcw,
  Calendar,
  LogOut,
  User,
  Users,
  Shield,
  Coins,
  Flame,
  Home,
  Info,
  Gift,
  Mail,
  AlertTriangle,
  Heart,
  ChevronDown,
  Utensils,
  Plane,
  Building2,
  Car,
  ShoppingBag,
  GraduationCap,
  HeartPulse,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { api, formatVND, getToken, setToken } from './api';
import HomePage from './components/HomePage';
import AboutPage from './components/AboutPage';
import ContactPage from './components/ContactPage';
import AuthPage from './components/AuthPage';
import RewardsPage from './components/RewardsPage';
import KpiCards from './components/KpiCards';
import CashflowChart from './components/CashflowChart';
import CategoryPieChart from './components/CategoryPieChart';
import BudgetTracker from './components/BudgetTracker';
import TransactionForm from './components/TransactionForm';
import TransactionTable from './components/TransactionTable';
import AdminPanel from './components/AdminPanel';

const PERIODS = [
  { key: 'day', label: 'Ngày' },
  { key: 'week', label: 'Tuần' },
  { key: 'month', label: 'Tháng' },
  { key: 'year', label: 'Năm' },
];

const ESSENTIAL_CATEGORIES = [
  { name: 'Ăn uống', icon: Utensils },
  { name: 'Du lịch', icon: Plane },
  { name: 'Nhà ở & Tiện ích', icon: Building2 },
  { name: 'Di chuyển', icon: Car },
  { name: 'Mua sắm', icon: ShoppingBag },
  { name: 'Học tập & Công việc', icon: GraduationCap },
  { name: 'Giải trí & Hẹn hò', icon: Sparkles },
  { name: 'Sức khỏe', icon: HeartPulse },
  { name: 'Hóa đơn & Khác', icon: Receipt },
];

export default function App() {
  const todayStr = new Date().toISOString().slice(0, 10);

  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Page route: 'home' | 'about' | 'fund' | 'contact' | 'rewards' | 'auth' | 'admin'
  const [page, setPage] = useState('home');
  const [authMode, setAuthMode] = useState('login');

  // Separated Fund & Timeframe state
  const [fundType, setFundType] = useState('personal'); // 'personal' | 'couple'
  const [period, setPeriod] = useState('month'); // 'day' | 'week' | 'month' | 'year'
  const [refDate, setRefDate] = useState(todayStr);

  const [categories, setCategories] = useState({ expense: [], income: [] });
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ search: '', type: 'all', category: 'all' });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [fundMenuOpen, setFundMenuOpen] = useState(false);
  const fileInputRef = useRef(null);
  const fundMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (fundMenuRef.current && !fundMenuRef.current.contains(e.target)) {
        setFundMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleLogout = useCallback(() => {
    setToken('');
    setUser(null);
    setSummary(null);
    setTransactions([]);
    setFundType('personal');
    setPeriod('month');
    setPage('home');
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    api
      .getMe()
      .then((me) => setUser(me))
      .catch(() => setToken(''))
      .finally(() => setAuthChecking(false));
  }, []);

  const loadFinanceData = useCallback(async () => {
    if (!user || page !== 'fund') return;
    setError('');
    try {
      const [catRes, sumRes, monRes, brkRes, txRes] = await Promise.all([
        api.getCategories(),
        api.getSummary(fundType, period, refDate),
        api.getMonthlyCashflow(fundType, period, refDate),
        api.getCategoryBreakdown(fundType, period, refDate),
        api.getTransactions({
          fund_type: fundType,
          period,
          ref_date: refDate,
          search: filters.search,
          type: filters.type,
          category: filters.category,
        }),
      ]);

      setCategories(catRes);
      setSummary(sumRes);
      setMonthly(monRes);
      setBreakdown(brkRes);
      setTransactions(txRes);
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        return;
      }
      setError(`Không thể kết nối máy chủ (${err.message}).`);
    } finally {
      setLoading(false);
    }
  }, [user, page, fundType, period, refDate, filters, handleLogout]);

  useEffect(() => {
    if (user && page === 'fund') {
      setLoading(true);
      loadFinanceData();
    }
  }, [user, page, loadFinanceData]);

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setPage('auth');
  };

  const handleSwitchFund = (nextFund) => {
    setFundType(nextFund);
    setFilters({ search: '', type: 'all', category: 'all' });
  };

  const handleDelete = async (id) => {
    await api.deleteTransaction(id);
    showToast('Đã xóa giao dịch.');
    loadFinanceData();
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.importCsv(fundType, file);
      showToast(`Đã nhập ${res.imported} giao dịch.`);
      loadFinanceData();
    } catch (err) {
      showToast(`Lỗi nhập CSV: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDemo = async () => {
    const res = await api.resetDemo();
    showToast(`Đã nạp ${res.transactions_seeded} giao dịch mẫu.`);
    loadFinanceData();
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF7F8] text-sm text-slate-500">
        Đang tải...
      </div>
    );
  }

  const isAdmin = user?.role === 'admin';
  const breakdownMap = Object.fromEntries((breakdown || []).map((b) => [b.category, b]));

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF7F8]">
      {/* Top Navigation: Trang chủ · Giới thiệu · Quỹ · Liên hệ · Tích xu */}
      <header className="sticky top-0 z-20 border-b border-rose-100 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          {/* Logo */}
          <button
            onClick={() => setPage('home')}
            className="flex shrink-0 items-center gap-2 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white shadow-2xs">
              <Wallet className="h-4 w-4" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-slate-900">
              Sổ Quỹ
            </span>
          </button>

          {/* 5 Core Nav Links */}
          <nav className="flex flex-wrap items-center gap-1">
            <button
              onClick={() => setPage('home')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                page === 'home'
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-slate-600 hover:bg-rose-50/60 hover:text-rose-600'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              Trang chủ
            </button>

            <button
              onClick={() => setPage('about')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                page === 'about'
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-slate-600 hover:bg-rose-50/60 hover:text-rose-600'
              }`}
            >
              <Info className="h-3.5 w-3.5" />
              Giới thiệu
            </button>

            <div ref={fundMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setFundMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                  page === 'fund'
                    ? 'bg-rose-50 text-rose-600'
                    : 'text-slate-600 hover:bg-rose-50/60 hover:text-rose-600'
                }`}
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>
                  {page === 'fund'
                    ? fundType === 'couple'
                      ? 'Quỹ Cặp Đôi'
                      : 'Quỹ Cá Nhân'
                    : 'Quỹ'}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    fundMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {fundMenuOpen && (
                <div className="absolute left-0 top-full z-30 mt-1.5 w-48 overflow-hidden rounded-2xl border border-rose-100 bg-white p-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      handleSwitchFund('personal');
                      setPage('fund');
                      setFundMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      page === 'fund' && fundType === 'personal'
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-700 hover:bg-rose-50 hover:text-rose-600'
                    }`}
                  >
                    <User className="h-3.5 w-3.5" />
                    Quỹ Cá Nhân
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleSwitchFund('couple');
                      setPage('fund');
                      setFundMenuOpen(false);
                    }}
                    className={`mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      page === 'fund' && fundType === 'couple'
                        ? 'bg-red-600 text-white'
                        : 'text-slate-700 hover:bg-rose-50 hover:text-red-600'
                    }`}
                  >
                    <Heart className="h-3.5 w-3.5" />
                    Quỹ Cặp Đôi
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setPage('contact')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                page === 'contact'
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-slate-600 hover:bg-rose-50/60 hover:text-rose-600'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Liên hệ
            </button>

            <button
              onClick={() => setPage('rewards')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                page === 'rewards'
                  ? 'bg-pink-50 text-pink-600'
                  : 'text-slate-600 hover:bg-rose-50/60 hover:text-rose-600'
              }`}
            >
              <Gift className="h-3.5 w-3.5" />
              Tích xu
            </button>

            {isAdmin && (
              <button
                onClick={() => setPage('admin')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                  page === 'admin'
                    ? 'bg-red-700 text-white'
                    : 'text-red-700 hover:bg-red-50'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                Quản trị
              </button>
            )}
          </nav>

          {/* Right Auth / User Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {!user ? (
              <>
                <button
                  onClick={() => openAuth('login')}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    page === 'auth' && authMode === 'login'
                      ? 'bg-rose-50 text-rose-600'
                      : 'text-slate-700 hover:bg-rose-50 hover:text-rose-600'
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => openAuth('register')}
                  className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                >
                  Đăng ký
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setPage('rewards')}
                  className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                  title="Tích xu & Điểm danh"
                >
                  <span className="inline-flex items-center gap-1">
                    <Coins className="h-3.5 w-3.5 text-rose-600" />
                    {user.coins || 0}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-red-600">
                    <Flame className="h-3.5 w-3.5" />
                    {user.streak_days || 0}
                  </span>
                </button>

                <div className="flex items-center gap-1.5 rounded-xl border border-rose-100 bg-rose-50/50 px-2.5 py-1 text-xs">
                  <span className="max-w-24 truncate font-semibold text-slate-800">
                    {user.full_name}
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      isAdmin
                        ? 'bg-red-100 text-red-700'
                        : 'bg-pink-100 text-pink-700'
                    }`}
                  >
                    {isAdmin ? 'Admin' : 'User'}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="rounded-xl border border-rose-100 bg-white p-1.5 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  title="Đăng xuất"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        {page === 'home' && (
          <HomePage
            user={user}
            onOpenAuth={openAuth}
            onNavigate={setPage}
          />
        )}

        {page === 'about' && <AboutPage />}

        {page === 'contact' && <ContactPage user={user} />}

        {page === 'auth' && !user && (
          <AuthPage
            key={authMode}
            initialMode={authMode}
            onAuthSuccess={(loggedInUser) => {
              setUser(loggedInUser);
              setPage(loggedInUser.role === 'admin' ? 'admin' : 'fund');
            }}
          />
        )}

        {page === 'rewards' && (
          <RewardsPage
            user={user}
            onOpenAuth={openAuth}
            onUserUpdated={(updatedUser) => setUser(updatedUser)}
          />
        )}

        {page === 'admin' && isAdmin && <AdminPanel currentUser={user} />}

        {/* Quỹ Page — Clearly split into 2 parts: Quỹ Cá Nhân & Quỹ Cặp Đôi */}
        {page === 'fund' && (
          <div className="space-y-5">
            {!user && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs">
                <p className="font-medium text-rose-900">
                  Đăng nhập để ghi chép giao dịch và lưu hạn mức cho Quỹ cá nhân &amp; Quỹ cặp đôi.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAuth('login')}
                    className="rounded-xl bg-rose-600 px-3.5 py-1.5 font-semibold text-white hover:bg-rose-700"
                  >
                    Đăng nhập
                  </button>
                  <button
                    onClick={() => openAuth('register')}
                    className="rounded-xl border border-rose-200 bg-white px-3.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    Đăng ký
                  </button>
                </div>
              </div>
            )}

            {/* 2 Separated Fund Cards: Phần 1 Quỹ Cá Nhân | Phần 2 Quỹ Cặp Đôi */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <button
                type="button"
                onClick={() => handleSwitchFund('personal')}
                className={`flex items-center justify-between rounded-3xl border p-5 text-left transition ${
                  fundType === 'personal'
                    ? 'border-rose-500 bg-rose-600 text-white shadow-sm'
                    : 'border-rose-100 bg-white text-slate-900 hover:border-rose-300'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`rounded-2xl p-3 ${
                      fundType === 'personal'
                        ? 'bg-white/20 text-white'
                        : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    <User className="h-5 w-5" />
                  </span>
                  <div>
                    <p
                      className={`text-[11px] font-semibold uppercase tracking-wide ${
                        fundType === 'personal' ? 'text-rose-100' : 'text-rose-500'
                      }`}
                    >
                      Phần 1
                    </p>
                    <h2 className="text-base font-bold">Quỹ Cá Nhân</h2>
                    <p
                      className={`text-xs ${
                        fundType === 'personal' ? 'text-rose-100' : 'text-slate-500'
                      }`}
                    >
                      Chi tiêu riêng theo ngày, tuần, tháng, năm
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    fundType === 'personal'
                      ? 'bg-white text-rose-600'
                      : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  {fundType === 'personal' ? 'Đang chọn' : 'Xem quỹ'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSwitchFund('couple')}
                className={`flex items-center justify-between rounded-3xl border p-5 text-left transition ${
                  fundType === 'couple'
                    ? 'border-red-600 bg-red-600 text-white shadow-sm'
                    : 'border-rose-100 bg-white text-slate-900 hover:border-red-300'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`rounded-2xl p-3 ${
                      fundType === 'couple'
                        ? 'bg-white/20 text-white'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    <Heart className="h-5 w-5" />
                  </span>
                  <div>
                    <p
                      className={`text-[11px] font-semibold uppercase tracking-wide ${
                        fundType === 'couple' ? 'text-red-100' : 'text-red-500'
                      }`}
                    >
                      Phần 2
                    </p>
                    <h2 className="text-base font-bold">Quỹ Cặp Đôi</h2>
                    <p
                      className={`text-xs ${
                        fundType === 'couple' ? 'text-red-100' : 'text-slate-500'
                      }`}
                    >
                      Đóng góp chung, hẹn hò &amp; du lịch hai người
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    fundType === 'couple'
                      ? 'bg-white text-red-600'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {fundType === 'couple' ? 'Đang chọn' : 'Xem quỹ'}
                </span>
              </button>
            </div>

            {/* Timeframe Filter Bar: Ngày · Tuần · Tháng · Năm + Date Picker + Tools */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-white p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 rounded-xl bg-rose-50 p-1">
                  {PERIODS.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setPeriod(p.key)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        period === p.key
                          ? 'bg-rose-600 text-white shadow-2xs'
                          : 'text-rose-700 hover:bg-white/70'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-100 bg-[#FFF7F8] px-2.5 py-1.5 text-xs">
                  <Calendar className="h-3.5 w-3.5 text-rose-500" />
                  <input
                    type="date"
                    value={refDate}
                    onChange={(e) => setRefDate(e.target.value || todayStr)}
                    className="bg-transparent font-medium text-slate-700 focus:outline-none"
                  />
                </div>
              </div>

              {user && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleImportCsv}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-100 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Nhập CSV
                  </button>

                  <a
                    href={api.exportCsvUrl(fundType, period === 'month' ? refDate.slice(0, 7) : 'all')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-100 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Xuất CSV
                  </a>

                  <button
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-100 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50"
                    title="Nạp dữ liệu mẫu"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Mẫu
                  </button>
                </div>
              )}
            </div>

            {/* Specific Essential Categories Grid (Ăn uống, Du lịch, ...) */}
            <div className="rounded-3xl border border-rose-100 bg-white p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Chi tiêu theo Danh mục —{' '}
                    <span className="text-rose-600">
                      {fundType === 'couple' ? 'Quỹ Cặp Đôi' : 'Quỹ Cá Nhân'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Hiển thị theo{' '}
                    <strong>
                      {PERIODS.find((p) => p.key === period)?.label.toLowerCase()}
                    </strong>{' '}
                    ({refDate})
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {ESSENTIAL_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const stat = user ? breakdownMap[cat.name] : null;
                  const amount = stat?.amount || 0;
                  const count = stat?.count || 0;
                  return (
                    <div
                      key={cat.name}
                      className="rounded-2xl border border-rose-100 bg-[#FFF7F8] p-3.5 transition hover:border-rose-300"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-xl bg-white p-2 text-rose-600 shadow-2xs">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="text-[10px] font-medium text-slate-400">
                          {count} mục
                        </span>
                      </div>
                      <p className="mt-2.5 truncate text-xs font-semibold text-slate-800">
                        {cat.name}
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-rose-600">
                        {formatVND(amount)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Full Logged-in Workspace */}
            {user && (
              <>
                {toast && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-800">
                    {toast}
                  </div>
                )}

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                {loading ? (
                  <div className="flex h-48 items-center justify-center text-sm text-slate-500">
                    Đang tải dữ liệu...
                  </div>
                ) : (
                  <>
                    <KpiCards summary={summary} fundType={fundType} />

                    {fundType === 'couple' && summary?.contributors?.length > 0 && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {summary.contributors.map((c) => (
                          <div
                            key={c.name}
                            className="flex items-center justify-between rounded-2xl border border-rose-100 bg-white px-4 py-3 text-xs"
                          >
                            <span className="font-bold text-slate-800">{c.name}</span>
                            <div className="text-right">
                              {c.contributed > 0 && (
                                <p className="font-semibold text-pink-600">
                                  +{formatVND(c.contributed)}
                                </p>
                              )}
                              {c.spent > 0 && (
                                <p className="font-medium text-red-600">
                                  -{formatVND(c.spent)}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {summary?.anomalies?.length > 0 && (
                      <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                        <span>
                          Chi cao bất thường: <strong>{summary.anomalies[0].description}</strong> (
                          {formatVND(summary.anomalies[0].amount)})
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div className="lg:col-span-7">
                        <CashflowChart data={monthly} fundType={fundType} period={period} />
                      </div>
                      <div className="lg:col-span-5">
                        <CategoryPieChart data={breakdown} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div className="lg:col-span-5">
                        <TransactionForm
                          categories={categories}
                          fundType={fundType}
                          onCreated={loadFinanceData}
                        />
                      </div>
                      <div className="lg:col-span-7">
                        <BudgetTracker
                          breakdown={breakdown}
                          fundType={fundType}
                          period={period}
                          onUpdated={loadFinanceData}
                        />
                      </div>
                    </div>

                    <TransactionTable
                      transactions={transactions}
                      categories={categories}
                      fundType={fundType}
                      filters={filters}
                      onFilterChange={setFilters}
                      onDelete={handleDelete}
                    />
                  </>
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="mt-10 border-t border-rose-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:px-6">
          <span className="font-semibold text-rose-600">Sổ Quỹ © 2026</span>
          <div className="flex items-center gap-4">
            <button onClick={() => setPage('home')} className="hover:text-rose-600">
              Trang chủ
            </button>
            <button onClick={() => setPage('about')} className="hover:text-rose-600">
              Giới thiệu
            </button>
            <button onClick={() => setPage('contact')} className="hover:text-rose-600">
              Liên hệ
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
