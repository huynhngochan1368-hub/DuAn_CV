import React from 'react';
import {
  Wallet,
  Users,
  Coins,
  Flame,
  PiggyBank,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function HomePage({ onOpenAuth, onOpenAbout }) {
  return (
    <div className="space-y-10 py-4">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <PiggyBank className="h-3.5 w-3.5" />
            Sổ chi tiêu &amp; tiết kiệm hằng ngày
          </span>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Ghi chi tiêu gọn nhẹ.
            <br />
            <span className="text-emerald-600">Tích xu tiết kiệm mỗi ngày.</span>
          </h1>

          <p className="max-w-lg text-sm text-slate-500">
            Quản lý riêng Quỹ cá nhân và Quỹ cặp đôi, đặt hạn mức từ 0 ₫ và giữ chuỗi
            điểm danh hằng ngày.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onOpenAuth('register')}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              Bắt đầu miễn phí
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onOpenAuth('login')}
              className="rounded-2xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-stone-50"
            >
              Đăng nhập
            </button>
            <button
              onClick={onOpenAbout}
              className="px-2 py-2 text-sm font-medium text-slate-500 hover:text-emerald-700"
            >
              Tìm hiểu thêm
            </button>
          </div>
        </div>

        {/* Visual Mini App Preview Card */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Wallet className="h-4 w-4" />
                </span>
                <span className="text-sm font-bold text-slate-900">Sổ Quỹ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                  <Coins className="h-3.5 w-3.5" />
                  120 xu
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700">
                  <Flame className="h-3.5 w-3.5" />
                  5 ngày
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-emerald-50 p-3.5">
                <p className="text-[11px] font-medium text-emerald-700">Quỹ Cá Nhân</p>
                <p className="mt-1 text-lg font-bold text-slate-900">6.450.000 ₫</p>
              </div>
              <div className="rounded-2xl bg-rose-50 p-3.5">
                <p className="text-[11px] font-medium text-rose-700">Quỹ Cặp Đôi</p>
                <p className="mt-1 text-lg font-bold text-slate-900">3.200.000 ₫</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-stone-100 bg-stone-50 p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Điểm danh 7 ngày</span>
                <span className="font-semibold text-amber-600">+100 xu</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px]">
                {[10, 15, 20, 25, 30, 40, 100].map((v, i) => (
                  <div
                    key={i}
                    className={`rounded-xl py-1.5 font-semibold ${
                      i < 5
                        ? 'bg-emerald-600 text-white'
                        : i === 5
                        ? 'border border-amber-300 bg-amber-50 text-amber-700'
                        : 'bg-white text-slate-400'
                    }`}
                  >
                    +{v}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Ghi giao dịch 3 giây
              </span>
              <span>Hạn mức từ 0 ₫</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Compact Feature Tiles */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <span className="inline-flex rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
            <Users className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Quỹ Cá Nhân &amp; Cặp Đôi
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Quản lý riêng quỹ cá nhân và quỹ chung của hai người.
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <span className="inline-flex rounded-xl bg-amber-50 p-2.5 text-amber-600">
            <Coins className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Tích Xu &amp; Điểm Hằng Ngày
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Điểm danh giữ chuỗi, làm nhiệm vụ và đổi huy hiệu tiết kiệm.
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <span className="inline-flex rounded-xl bg-sky-50 p-2.5 text-sky-700">
            <PiggyBank className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Hạn Mức Chủ Động Từ 0 ₫
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Tự đặt hạn mức từng hạng mục và theo dõi biểu đồ trực quan.
          </p>
        </div>
      </section>
    </div>
  );
}
