import React, { useState } from 'react';
import {
  Wallet,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Users,
  ShieldCheck,
  PieChart,
  ArrowRight,
} from 'lucide-react';
import { api, setToken } from '../api';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [seedDemo, setSeedDemo] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const fillAccount = (targetEmail, targetPassword) => {
    setMode('login');
    setEmail(targetEmail);
    setPassword(targetPassword);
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
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg lg:grid-cols-12">
        {/* Left Info Panel */}
        <div className="flex flex-col justify-between bg-slate-900 p-8 text-white lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">Sổ Quỹ</h1>
                <p className="text-[11px] text-slate-400">
                  Tài chính cá nhân &amp; cặp đôi
                </p>
              </div>
            </div>

            <h2 className="mt-8 text-2xl font-semibold leading-snug">
              Ghi chép gọn gàng, kiểm soát chi tiêu mỗi ngày
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Tách biệt rõ ràng giữa Quỹ cá nhân và Quỹ cặp đôi, chủ động đặt hạn mức
              ngân sách cho từng hạng mục và theo dõi biểu đồ thu chi theo tháng.
            </p>

            <div className="mt-8 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <span className="rounded-lg bg-slate-800 p-2 text-teal-400">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-medium">Quỹ Cá Nhân &amp; Quỹ Cặp Đôi</p>
                  <p className="text-xs text-slate-400">
                    Theo dõi riêng từng quỹ và phần đóng góp của mỗi người
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="rounded-lg bg-slate-800 p-2 text-teal-400">
                  <PieChart className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-medium">Hạn mức linh hoạt từ 0 ₫</p>
                  <p className="text-xs text-slate-400">
                    Chủ động cập nhật định mức chi tiêu thực tế cho từng nhóm
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="rounded-lg bg-slate-800 p-2 text-teal-400">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-medium">Phân quyền User &amp; Admin</p>
                  <p className="text-xs text-slate-400">
                    Dữ liệu cá nhân bảo mật, mô hình phân loại do Admin quản trị
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-8 text-xs text-slate-500">Sổ Quỹ · Phiên bản 2.0</p>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 lg:col-span-7">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Đăng ký
            </button>
          </div>

          <div className="mt-6">
            <h3 className="text-xl font-bold text-slate-900">
              {mode === 'login' ? 'Đăng nhập vào Sổ Quỹ' : 'Tạo tài khoản mới'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {mode === 'login'
                ? 'Nhập email và mật khẩu để tiếp tục.'
                : 'Tài khoản mới bắt đầu sạch sẽ ở mức 0 ₫ cho mọi hạng mục.'}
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
                    className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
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
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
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
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-10 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={seedDemo}
                    onChange={(e) => setSeedDemo(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span>Thêm sẵn dữ liệu mẫu (Quỹ cá nhân &amp; Quỹ cặp đôi)</span>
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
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
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <p className="font-semibold text-slate-800">Tài khoản User mẫu</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  demo@soquy.vn / 123456
                </p>
                <button
                  type="button"
                  onClick={() => fillAccount('demo@soquy.vn', '123456')}
                  className="mt-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Điền nhanh User
                </button>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs">
                <p className="font-semibold text-amber-900">Tài khoản Admin</p>
                <p className="mt-0.5 text-[11px] text-amber-700">
                  admin@soquy.vn / admin123
                </p>
                <button
                  type="button"
                  onClick={() => fillAccount('admin@soquy.vn', 'admin123')}
                  className="mt-2 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
                >
                  Điền nhanh Admin
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
