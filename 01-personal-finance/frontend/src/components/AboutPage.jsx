import React from 'react';
import { Wallet, Code2, ShieldCheck, PiggyBank, Users } from 'lucide-react';

export default function AboutPage() {
  const stack = ['React', 'Vite', 'Tailwind CSS', 'Recharts', 'FastAPI', 'SQLite', 'scikit-learn'];

  return (
    <div className="mx-auto max-w-3xl space-y-5 py-4">
      <div className="rounded-3xl border border-stone-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <Wallet className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Về Sổ Quỹ</h1>
            <p className="text-xs text-slate-500">
              Ứng dụng web quản lý chi tiêu &amp; tiết kiệm hằng ngày
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          Sổ Quỹ được xây dựng với mục tiêu giúp sinh viên và người đi làm ghi chép chi
          tiêu nhanh gọn, tách biệt quỹ cá nhân với quỹ cặp đôi, đồng thời tạo thói quen
          tiết kiệm thông qua tính năng điểm danh tích xu hằng ngày.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <Users className="h-5 w-5 text-emerald-600" />
          <h3 className="mt-2.5 text-sm font-bold text-slate-900">2 Quỹ Độc Lập</h3>
          <p className="mt-1 text-xs text-slate-500">Quỹ cá nhân và Quỹ cặp đôi riêng biệt.</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <PiggyBank className="h-5 w-5 text-amber-500" />
          <h3 className="mt-2.5 text-sm font-bold text-slate-900">Tích Xu Kỷ Luật</h3>
          <p className="mt-1 text-xs text-slate-500">Điểm danh 7 ngày, nhiệm vụ &amp; huy hiệu.</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <ShieldCheck className="h-5 w-5 text-slate-700" />
          <h3 className="mt-2.5 text-sm font-bold text-slate-900">Phân Quyền Rõ Ràng</h3>
          <p className="mt-1 text-xs text-slate-500">User quản lý quỹ, Admin quản lý hệ thống.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Code2 className="h-4 w-4 text-emerald-600" />
          Công nghệ sử dụng
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {stack.map((tech) => (
            <span
              key={tech}
              className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-semibold text-slate-700"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
