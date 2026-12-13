import React from 'react';
import { Wallet, ShieldCheck, PiggyBank, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 py-4">
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-600 text-white">
            <Wallet className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Về Sổ Quỹ</h1>
            <p className="text-xs text-slate-500">
              Ứng dụng quản lý chi tiêu &amp; tiết kiệm hằng ngày
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          Sổ Quỹ giúp bạn ghi chép thu chi gọn nhẹ mỗi ngày, tách biệt rõ ràng giữa
          Quỹ cá nhân và Quỹ cặp đôi, đồng thời duy trì thói quen tiết kiệm thông qua
          điểm danh tích xu và đổi huy hiệu.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-rose-100 bg-white p-4">
          <span className="inline-flex rounded-xl bg-rose-50 p-2 text-rose-600">
            <Users className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">2 Quỹ Độc Lập</h3>
          <p className="mt-1 text-xs text-slate-500">
            Quỹ cá nhân và Quỹ cặp đôi quản lý riêng biệt.
          </p>
        </div>

        <div className="rounded-2xl border border-rose-100 bg-white p-4">
          <span className="inline-flex rounded-xl bg-pink-50 p-2 text-pink-600">
            <PiggyBank className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">Tích Xu Kỷ Luật</h3>
          <p className="mt-1 text-xs text-slate-500">
            Điểm danh 7 ngày, hoàn thành nhiệm vụ &amp; đổi huy hiệu.
          </p>
        </div>

        <div className="rounded-2xl border border-rose-100 bg-white p-4">
          <span className="inline-flex rounded-xl bg-red-50 p-2 text-red-600">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">Bảo Mật Rõ Ràng</h3>
          <p className="mt-1 text-xs text-slate-500">
            Dữ liệu riêng từng tài khoản, phân quyền User &amp; Admin.
          </p>
        </div>
      </div>
    </div>
  );
}
