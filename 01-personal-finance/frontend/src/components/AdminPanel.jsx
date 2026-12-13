import React, { useCallback, useEffect, useState } from 'react';
import {
  Shield,
  Users,
  Database,
  Cpu,
  RefreshCw,
  CheckCircle2,
  UserCheck,
  HeartHandshake,
} from 'lucide-react';
import { api } from '../api';

export default function AdminPanel({ currentUser }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setError('');
    try {
      const data = await api.getAdminOverview();
      setOverview(data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu quản trị.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleRetrain = async () => {
    setRetraining(true);
    setStatusMsg('');
    try {
      const res = await api.retrainAdminMl();
      setStatusMsg(
        `Đã huấn luyện lại mô hình từ toàn bộ giao dịch hệ thống! 5-Fold CV Accuracy: ${res.metrics.cv_accuracy}%`
      );
      loadOverview();
    } catch (err) {
      setError(err.message);
    } finally {
      setRetraining(false);
    }
  };

  const handleToggleRole = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    try {
      await api.updateUserRole(targetUser.id, nextRole);
      setStatusMsg(
        `Đã cập nhật quyền tài khoản ${targetUser.email} thành ${nextRole.toUpperCase()}.`
      );
      loadOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Đang tải bảng điều khiển quản trị...
      </div>
    );
  }

  if (error && !overview) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
        {error}
      </div>
    );
  }

  const metrics = overview?.ml_metrics;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-900 px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-amber-500/20 p-2.5 text-amber-400">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold">Khu vực Quản trị Hệ thống (Admin)</h2>
            <p className="text-xs text-slate-400">
              Quản lý mô hình phân loại giao dịch tự động và phân quyền tài khoản người dùng
            </p>
          </div>
        </div>
        <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
          Quyền: Quản trị viên
        </span>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* System Summary KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tổng Tài khoản</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {overview?.total_users || 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Gồm {overview?.admin_count || 0} Admin &amp;{' '}
            {(overview?.total_users || 0) - (overview?.admin_count || 0)} User
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tổng Giao dịch Hệ thống</span>
            <Database className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {overview?.total_transactions || 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Dữ liệu dùng để huấn luyện phân loại
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Quỹ Cá Nhân</span>
            <UserCheck className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {overview?.personal_transactions || 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Giao dịch quỹ cá nhân</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Quỹ Cặp Đôi</span>
            <HeartHandshake className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {overview?.couple_transactions || 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Giao dịch quỹ cặp đôi</p>
        </div>
      </div>

      {/* ML Model Management (Admin Only) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Quản lý Mô hình Phân loại Giao dịch (NLP / Machine Learning)
              </h3>
              <p className="text-xs text-slate-500">
                {metrics?.model_name || 'TF-IDF (char_wb 2-5) + Logistic Regression'}
              </p>
            </div>
          </div>

          <button
            onClick={handleRetrain}
            disabled={retraining}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${retraining ? 'animate-spin' : ''}`} />
            {retraining ? 'Đang huấn luyện...' : 'Huấn luyện lại mô hình (Retrain)'}
          </button>
        </div>

        {metrics && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">5-Fold CV Accuracy</p>
              <p className="mt-1 text-xl font-bold text-teal-700">
                {metrics.cv_accuracy}%
              </p>
              <p className="text-[11px] text-slate-400">Độ lệch chuẩn ± {metrics.cv_std}%</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">Mẫu Chi tiêu</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {metrics.expense_samples}
              </p>
              <p className="text-[11px] text-slate-400">
                {metrics.expense_categories?.length || 0} hạng mục chi
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">Mẫu Thu nhập</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {metrics.income_samples}
              </p>
              <p className="text-[11px] text-slate-400">
                {metrics.income_categories?.length || 0} hạng mục thu
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">Học từ dữ liệu thực</p>
              <p className="mt-1 text-xl font-bold text-emerald-700">
                +{metrics.user_feedback_samples}
              </p>
              <p className="text-[11px] text-slate-400">giao dịch trong SQLite</p>
            </div>
          </div>
        )}
      </div>

      {/* User Management Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Danh sách Người dùng &amp; Phân quyền
          </h3>
          <p className="text-xs text-slate-500">
            Quản lý vai trò User / Admin trong hệ thống
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-3 font-medium">ID</th>
                <th className="py-2.5 pr-3 font-medium">Họ tên</th>
                <th className="py-2.5 pr-3 font-medium">Email</th>
                <th className="py-2.5 pr-3 font-medium">Vai trò</th>
                <th className="py-2.5 pr-3 text-right font-medium">Số giao dịch</th>
                <th className="py-2.5 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(overview?.users || []).map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 pr-3 text-slate-400">#{u.id}</td>
                    <td className="py-2.5 pr-3 font-medium text-slate-800">
                      {u.full_name} {isSelf && <span className="text-slate-400">(Bạn)</span>}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{u.email}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          u.role === 'admin'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-medium text-slate-700">
                      {u.transaction_count}
                    </td>
                    <td className="py-2.5 text-right">
                      {isSelf ? (
                        <span className="text-[11px] text-slate-400">—</span>
                      ) : (
                        <button
                          onClick={() => handleToggleRole(u)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          {u.role === 'admin' ? 'Chuyển về User' : 'Cấp quyền Admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incoming Contact Messages */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Tin nhắn Liên hệ ({overview?.contact_messages?.length || 0})
          </h3>
        </div>
        {!overview?.contact_messages?.length ? (
          <p className="text-xs text-slate-400">Chưa có tin nhắn liên hệ nào.</p>
        ) : (
          <div className="space-y-2.5">
            {overview.contact_messages.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {m.subject} — <span className="font-normal text-slate-600">{m.full_name} ({m.email})</span>
                  </span>
                  <span className="text-[11px] text-slate-400">{m.created_at}</span>
                </div>
                <p className="mt-1 text-slate-600">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
