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
  PiggyBank,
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

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Page route: 'home' | 'about' | 'fund' | 'contact' | 'rewards' | 'auth' | 'admin'
  const [page, setPage] = useState('home');
  const [authMode, setAuthMode] = useState('login');

  // Active fund inside Quỹ: 'personal' | 'couple'
  const [fundType, setFundType] = useState('personal');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [categories, setCategories] = useState({ expense: [], income: [] });
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ search: '', type: 'all', category: 'all' });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleLogout = useCallback(() => {
    setToken('');
    setUser(null);
    setSummary(null);
    setTransactions([]);
    setSelectedMonth('all');
    setFundType('personal');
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
        api.getSummary(fundType, selectedMonth),
        api.getMonthlyCashflow(fundType),
        api.getCategoryBreakdown(fundType, selectedMonth),
        api.getTransactions({
          fund_type: fundType,
          month: selectedMonth,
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
  }, [user, page, fundType, selectedMonth, filters, handleLogout]);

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
    setSelectedMonth('all');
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
    setSelectedMonth('all');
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

            <button
              onClick={() => setPage('fund')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                page === 'fund'
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-slate-600 hover:bg-rose-50/60 hover:text-rose-600'
              }`}
            >
              <Wallet className="h-3.5 w-3.5" />
              Quỹ
            </button>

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

        {/* Guest Preview for Quỹ */}
        {page === 'fund' && !user && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs">
              <p className="font-medium text-rose-900">
                Đăng nhập để ghi chép giao dịch và đặt hạn mức cho Quỹ cá nhân &amp; Quỹ cặp đôi.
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

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-rose-100 bg-white p-6">
                <div className="flex items-center gap-3">
                  <span className="rounded-2xl bg-rose-100 p-3 text-rose-600">
                    <User className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Quỹ Cá Nhân</h2>
                    <p className="text-xs text-slate-500">Thu chi hằng ngày &amp; tiết kiệm riêng</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-[#FFF7F8] p-3.5">
                    <p className="text-slate-500">Hạn mức mặc định</p>
                    <p className="mt-1 text-lg font-extrabold text-rose-600">0 ₫</p>
                  </div>
                  <div className="rounded-2xl bg-[#FFF7F8] p-3.5">
                    <p className="text-slate-500">Hạng mục quản lý</p>
                    <p className="mt-1 text-lg font-extrabold text-slate-900">7 nhóm</p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-pink-100 bg-white p-6">
                <div className="flex items-center gap-3">
                  <span className="rounded-2xl bg-red-100 p-3 text-red-600">
                    <Heart className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Quỹ Cặp Đôi</h2>
                    <p className="text-xs text-slate-500">Đóng góp chung &amp; chi tiêu hai người</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-[#FFF7F8] p-3.5">
                    <p className="text-slate-500">Theo dõi đóng góp</p>
                    <p className="mt-1 text-lg font-extrabold text-red-600">Mình &amp; Người ấy</p>
                  </div>
                  <div className="rounded-2xl bg-[#FFF7F8] p-3.5">
                    <p className="text-slate-500">Biểu đồ trực quan</p>
                    <p className="mt-1 text-lg font-extrabold text-slate-900">Theo tháng</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-rose-200 bg-white p-8 text-center">
              <PiggyBank className="h-9 w-9 text-rose-500" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Bắt đầu sổ chi tiêu của riêng bạn
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Mọi hạng mục khởi tạo từ 0 ₫ để bạn tự cập nhật hạn mức chính thức.
              </p>
              <button
                onClick={() => openAuth('register')}
                className="mt-4 rounded-2xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Tạo tài khoản miễn phí
              </button>
            </div>
          </div>
        )}

        {/* Logged-in Quỹ Workspace */}
        {page === 'fund' && user && (
          <>
            {/* Fund Switcher + Compact Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 rounded-2xl border border-rose-100 bg-white p-1">
                <button
                  onClick={() => handleSwitchFund('personal')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    fundType === 'personal'
                      ? 'bg-rose-600 text-white'
                      : 'text-slate-600 hover:bg-rose-50'
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  Quỹ Cá Nhân
                </button>
                <button
                  onClick={() => handleSwitchFund('couple')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    fundType === 'couple'
                      ? 'bg-red-600 text-white'
                      : 'text-slate-600 hover:bg-rose-50'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  Quỹ Cặp Đôi
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-100 bg-white px-2.5 py-1.5 text-xs">
                  <Calendar className="h-3.5 w-3.5 text-rose-400" />
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-transparent font-medium text-slate-700 focus:outline-none"
                  >
                    <option value="all">Tất cả tháng</option>
                    {(summary?.available_months || [])
                      .slice()
                      .reverse()
                      .map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                  </select>
                </div>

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
                  href={api.exportCsvUrl(fundType, selectedMonth)}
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
            </div>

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
              <div className="flex h-64 items-center justify-center text-sm text-slate-500">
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
                            <p className="font-semibold text-rose-600">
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
                    <CashflowChart data={monthly} fundType={fundType} />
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
                      selectedMonth={selectedMonth}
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
