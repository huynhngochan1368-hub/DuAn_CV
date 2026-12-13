import React, { useState } from 'react';
import {
  BarChart3,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  PieChart,
  ArrowRight,
} from 'lucide-react';
import { api, setToken } from '../api';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [seedDemo, setSeedDemo] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const fillDemoAccount = () => {
    setMode('login');
    setEmail('demo@finpulse.vn');
    setPassword('123456');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setError('Vui lòng nhập họ tên (ít nhất 2 ký tự).');
        return;
      }
      if (password.length < 6) {
        setError('Mật khẩu cần có ít nhất 6 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Mật khẩu xác nhận không khớp.');
        return;
      }
    }

    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login({ email: email.trim(), password })
          : await api.register({
              full_name: fullName.trim(),
              email: email.trim(),
              password,
              seed_demo_data: seedDemo,
            });
      setToken(res.access_token);
      onAuthSuccess(res.user);
    } catch (err) {
      setError(err.message || 'Đã xảy ra lỗi, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
        {/* Left Feature Showcase */}
        <div className="flex flex-col justify-between bg-indigo-600 p-8 text-white lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">FinPulse AI</h1>
                <p className="text-[11px] text-indigo-200">
                  Personal Finance Analytics
                </p>
              </div>
            </div>

            <h2 className="mt-8 text-2xl font-bold leading-snug">
              Quản lý chi tiêu thông minh với Machine Learning
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-indigo-100">
              Theo dõi dòng tiền cá nhân, tự động phân loại giao dịch tiếng Việt/Anh
              và phát hiện khoản chi bất thường theo thời gian thực.
            </p>

            <div className="mt-8 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <span className="rounded-lg bg-white/15 p-2">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold">Tự động phân loại bằng NLP</p>
                  <p className="text-xs text-indigo-200">
                    TF-IDF + Logistic Regression gợi ý danh mục kèm độ tin cậy
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="rounded-lg bg-white/15 p-2">
                  <PieChart className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold">Dashboard &amp; Z-Score Anomaly</p>
                  <p className="text-xs text-indigo-200">
                    Trực quan hóa ngân sách và cảnh báo khoản chi vượt ngưỡng 2σ
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="rounded-lg bg-white/15 p-2">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold">Dữ liệu riêng biệt từng tài khoản</p>
                  <p className="text-xs text-indigo-200">
                    Xác thực JWT an toàn, mật khẩu mã hóa PBKDF2-SHA256
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-8 text-xs text-indigo-200">
            Data Analytics Portfolio · Project 01
          </p>
        </div>

        {/* Right Auth Form */}
        <div className="p-8 lg:col-span-7">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'login'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'register'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đăng ký tài khoản
            </button>
          </div>

          <div className="mt-6">
            <h3 className="text-xl font-bold text-slate-900">
              {mode === 'login' ? 'Chào mừng trở lại!' : 'Tạo tài khoản mới'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {mode === 'login'
                ? 'Đăng nhập để xem dashboard tài chính cá nhân của bạn.'
                : 'Đăng ký miễn phí để bắt đầu theo dõi và phân tích chi tiêu.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Họ và tên
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@example.com"
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ít nhất 6 ký tự"
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-10 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu"
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={seedDemo}
                    onChange={(e) => setSeedDemo(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>
                    Tạo sẵn dữ liệu mẫu (4 tháng) để trải nghiệm biểu đồ ngay
                  </span>
                </label>
              </>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading
                ? 'Đang xử lý...'
                : mode === 'login'
                ? 'Đăng nhập'
                : 'Tạo tài khoản'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-indigo-900">
                    Tài khoản Demo có sẵn dữ liệu:
                  </p>
                  <p className="mt-0.5 text-indigo-700">
                    Email: <code>demo@finpulse.vn</code> · Mật khẩu: <code>123456</code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fillDemoAccount}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white transition hover:bg-indigo-700"
                >
                  Điền nhanh
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
