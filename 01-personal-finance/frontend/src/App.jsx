import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Upload,
  Download,
  RotateCcw,
  Calendar,
  LogOut,
  UserCircle2,
} from 'lucide-react';
import { api, getToken, setToken } from './api';
import AuthPage from './components/AuthPage';
import KpiCards from './components/KpiCards';
import CashflowChart from './components/CashflowChart';
import CategoryPieChart from './components/CategoryPieChart';
import BudgetTracker from './components/BudgetTracker';
import TransactionForm from './components/TransactionForm';
import MlModelCard from './components/MlModelCard';
import TransactionTable from './components/TransactionTable';

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [selectedMonth, setSelectedMonth] = useState('all');
  const [categories, setCategories] = useState({ expense: [], income: [] });
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [mlMetrics, setMlMetrics] = useState(null);
  const [filters, setFilters] = useState({ search: '', type: 'all', category: 'all' });

  const [loading, setLoading] = useState(true);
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
  }, []);

  // Verify existing JWT token on initial load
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

  const loadAll = useCallback(async () => {
    if (!user) return;
    setError('');
    try {
      const [catRes, sumRes, monRes, brkRes, txRes, mlRes] = await Promise.all([
        api.getCategories(),
        api.getSummary(selectedMonth),
        api.getMonthlyCashflow(),
        api.getCategoryBreakdown(selectedMonth),
        api.getTransactions({
          month: selectedMonth,
          search: filters.search,
          type: filters.type,
          category: filters.category,
        }),
        api.getMlMetrics(),
      ]);

      setCategories(catRes);
      setSummary(sumRes);
      setMonthly(monRes);
      setBreakdown(brkRes);
      setTransactions(txRes);
      setMlMetrics(mlRes);
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        return;
      }
      setError(
        `Không thể kết nối Backend API (${err.message}). Hãy đảm bảo FastAPI đang chạy ở cổng 8000.`
      );
    } finally {
      setLoading(false);
    }
  }, [user, selectedMonth, filters, handleLogout]);

  useEffect(() => {
    if (user) {
      setLoading(true);
      loadAll();
    }
  }, [user, loadAll]);

  const handleDelete = async (id) => {
    await api.deleteTransaction(id);
    showToast('Đã xóa giao dịch.');
    loadAll();
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.importCsv(file);
      showToast(
        `Import thành công ${res.imported} giao dịch (${res.auto_categorized} giao dịch được ML tự động phân loại)!`
      );
      loadAll();
    } catch (err) {
      showToast(`Lỗi import CSV: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDemo = async () => {
    const res = await api.resetDemo();
    showToast(`Đã khôi phục ${res.transactions_seeded} giao dịch mẫu cho tài khoản của bạn.`);
    setSelectedMonth('all');
    loadAll();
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
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                FinPulse AI
              </h1>
              <p className="text-[11px] text-slate-500">
                Personal Finance Analytics &amp; ML Auto-Categorization
              </p>
            </div>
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
              Import CSV
            </button>

            <a
              href={api.exportCsvUrl(selectedMonth)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>

            <button
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              title="Khôi phục dữ liệu mẫu ban đầu"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset mẫu
            </button>

            <div className="flex items-center gap-2 border-l border-slate-200 pl-2">
              <div
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-800"
                title={user.email}
              >
                <UserCircle2 className="h-4 w-4 text-indigo-600" />
                <span className="max-w-28 truncate">{user.full_name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
                title="Đăng xuất"
              >
                <LogOut className="h-3.5 w-3.5" />
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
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
            Đang tải dữ liệu phân tích...
          </div>
        ) : (
          <>
            <KpiCards summary={summary} />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <CashflowChart data={monthly} />
              </div>
              <div className="lg:col-span-5">
                <CategoryPieChart data={breakdown} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <TransactionForm categories={categories} onCreated={loadAll} />
              </div>
              <div className="lg:col-span-7">
                <BudgetTracker
                  breakdown={breakdown}
                  selectedMonth={selectedMonth}
                  onUpdated={loadAll}
                />
              </div>
            </div>

            <MlModelCard
              metrics={mlMetrics}
              anomalies={summary?.anomalies}
              onRetrained={loadAll}
            />

            <TransactionTable
              transactions={transactions}
              categories={categories}
              filters={filters}
              onFilterChange={setFilters}
              onDelete={handleDelete}
            />
          </>
        )}
      </main>
    </div>
  );
}
