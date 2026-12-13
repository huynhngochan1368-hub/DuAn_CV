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
  AlertTriangle,
} from 'lucide-react';
import { api, formatVND, getToken, setToken } from './api';
import AuthPage from './components/AuthPage';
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

  // Active tab: 'personal' | 'couple' | 'admin'
  const [activeTab, setActiveTab] = useState('personal');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [categories, setCategories] = useState({ expense: [], income: [] });
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ search: '', type: 'all', category: 'all' });

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const fundType = activeTab === 'couple' ? 'couple' : 'personal';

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
    setActiveTab('personal');
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    api
      .getMe()
      .then((me) => {
        setUser(me);
        if (me.role === 'admin') setActiveTab('admin');
      })
      .catch(() => setToken(''))
      .finally(() => setAuthChecking(false));
  }, []);

  const loadFinanceData = useCallback(async () => {
    if (!user || activeTab === 'admin') return;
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
      setError(
        `Không thể kết nối máy chủ (${err.message}). Hãy kiểm tra Backend đang chạy ở cổng 8000.`
      );
    } finally {
      setLoading(false);
    }
  }, [user, activeTab, fundType, selectedMonth, filters, handleLogout]);

  useEffect(() => {
    if (user && activeTab !== 'admin') {
      setLoading(true);
      loadFinanceData();
    }
  }, [user, activeTab, loadFinanceData]);

  const handleSwitchTab = (nextTab) => {
    setActiveTab(nextTab);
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
      showToast(
        `Đã nhập ${res.imported} giao dịch vào ${
          fundType === 'couple' ? 'Quỹ cặp đôi' : 'Quỹ cá nhân'
        }.`
      );
      loadFinanceData();
    } catch (err) {
      showToast(`Lỗi nhập CSV: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDemo = async () => {
    const res = await api.resetDemo();
    showToast(`Đã nạp ${res.transactions_seeded} giao dịch mẫu (Quỹ cá nhân & Quỹ cặp đôi).`);
    setSelectedMonth('all');
    loadFinanceData();
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onAuthSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setSelectedMonth('all');
          setActiveTab(loggedInUser.role === 'admin' ? 'admin' : 'personal');
        }}
      />
    );
  }

  const isAdmin = user.role === 'admin';

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Clean Compact Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                Sổ Quỹ
              </h1>
              <p className="text-[11px] text-slate-500">
                Quản lý tài chính cá nhân &amp; cặp đôi
              </p>
            </div>
          </div>

          {/* Center Fund & Role Switcher */}
          <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => handleSwitchTab('personal')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'personal'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Quỹ Cá Nhân
            </button>
            <button
              onClick={() => handleSwitchTab('couple')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'couple'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Quỹ Cặp Đôi
            </button>
            {isAdmin && (
              <button
                onClick={() => handleSwitchTab('admin')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'admin'
                    ? 'bg-slate-900 text-amber-300 shadow-xs'
                    : 'text-amber-700 hover:bg-amber-50'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                Quản trị (Admin)
              </button>
            )}
          </nav>

          {/* Right User Profile & Logout */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
              <span className="max-w-28 truncate font-semibold text-slate-800">
                {user.full_name}
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                  isAdmin
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-teal-100 text-teal-800'
                }`}
              >
                {isAdmin ? 'Admin' : 'User'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              title="Đăng xuất"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6">
        {activeTab === 'admin' && isAdmin ? (
          <AdminPanel currentUser={user} />
        ) : (
          <>
            {/* Compact Toolbar for Current Fund */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {fundType === 'couple' ? 'Quỹ Cặp Đôi' : 'Quỹ Cá Nhân'}
                </h2>
                <p className="text-xs text-slate-500">
                  {fundType === 'couple'
                    ? 'Theo dõi khoản đóng góp chung và các chi tiêu dành cho hai người'
                    : 'Tổng quan thu nhập, chi tiêu và hạn mức ngân sách cá nhân'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-transparent font-medium text-slate-700 focus:outline-none"
                  >
                    <option value="all">Tất cả các tháng</option>
                    {(summary?.available_months || [])
                      .slice()
                      .reverse()
                      .map((m) => (
                        <option key={m} value={m}>
                          Tháng {m}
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Nhập CSV
                </button>

                <a
                  href={api.exportCsvUrl(fundType, selectedMonth)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Xuất CSV
                </a>

                <button
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  title="Nạp dữ liệu mẫu cho cả Quỹ cá nhân & Quỹ cặp đôi"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Dữ liệu mẫu
                </button>
              </div>
            </div>

            {toast && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
                {toast}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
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

                {/* Couple Fund Contributors Summary */}
                {fundType === 'couple' && summary?.contributors?.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Tổng hợp Đóng góp &amp; Chi tiêu Quỹ Cặp Đôi
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {summary.contributors.map((c) => (
                        <div
                          key={c.name}
                          className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-semibold text-slate-800">{c.name}</span>
                          <div className="text-right">
                            {c.contributed > 0 && (
                              <p className="font-semibold text-emerald-700">
                                Góp: +{formatVND(c.contributed)}
                              </p>
                            )}
                            {c.spent > 0 && (
                              <p className="font-medium text-rose-600">
                                Chi: -{formatVND(c.spent)}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Compact Anomaly Notice (if any) */}
                {summary?.anomalies?.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs">
                    <div className="flex items-center gap-2 text-amber-900">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                      <span>
                        <strong>Lưu ý chi tiêu cao:</strong>{' '}
                        {summary.anomalies[0].description} ({summary.anomalies[0].date}) —{' '}
                        <strong>{formatVND(summary.anomalies[0].amount)}</strong>
                        {summary.anomalies.length > 1
                          ? ` và ${summary.anomalies.length - 1} khoản khác`
                          : ''}
                      </span>
                    </div>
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
    </div>
  );
}
