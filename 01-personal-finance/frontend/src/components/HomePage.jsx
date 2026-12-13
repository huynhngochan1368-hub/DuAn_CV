import React from 'react';
import {
  Users,
  Coins,
  PiggyBank,
  ArrowRight,
  Flame,
  Wallet,
  Heart,
} from 'lucide-react';

export default function HomePage({ user, onOpenAuth, onNavigate }) {
  return (
    <div className="space-y-8 py-2">
      {/* Main Poster Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-stone-200 bg-gradient-to-br from-emerald-50 via-[#FAF9F6] to-amber-50/70 shadow-xs">
        <div className="grid grid-cols-1 items-center gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
          {/* Left Copy */}
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-emerald-700 shadow-2xs ring-1 ring-emerald-200/70">
              <PiggyBank className="h-3.5 w-3.5" />
              Sổ chi tiêu &amp; tiết kiệm hằng ngày
            </span>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              Quản lý quỹ gọn gàng.
              <br />
              <span className="text-emerald-600">Tích xu đều đặn mỗi ngày.</span>
            </h1>

            <p className="max-w-md text-sm text-slate-600">
              Tách riêng Quỹ cá nhân và Quỹ cặp đôi, tự đặt hạn mức từ 0 ₫ và giữ chuỗi
              điểm danh nhận huy hiệu.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <>
                  <button
                    onClick={() => onNavigate('fund')}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                  >
                    Mở Sổ Quỹ ngay
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onNavigate('rewards')}
                    className="inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
                  >
                    <Coins className="h-4 w-4" />
                    Điểm danh tích xu
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                  >
                    Bắt đầu miễn phí
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onNavigate('about')}
                    className="rounded-2xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-stone-50"
                  >
                    Tìm hiểu thêm
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Custom Poster Artwork */}
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-white shadow-md">
              <img
                src="/images/hero-poster.jpg"
                alt="Sổ Quỹ Poster"
                className="aspect-16/10 w-full object-cover"
              />
              {/* Floating mini status chips */}
              <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs backdrop-blur-xs">
                  <Wallet className="h-3.5 w-3.5 text-emerald-600" />
                  Quỹ Cá Nhân
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs backdrop-blur-xs">
                  <Heart className="h-3.5 w-3.5 text-rose-500" />
                  Quỹ Cặp Đôi
                </span>
              </div>
              <div className="absolute right-3 top-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-3 py-1 text-xs font-extrabold text-slate-900 shadow-xs">
                  <Flame className="h-3.5 w-3.5" />
                  +100 xu / tuần
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Quick Highlight Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          onClick={() => (user ? onNavigate('fund') : onOpenAuth('register'))}
          className="group rounded-2xl border border-stone-200 bg-white p-5 text-left transition hover:border-emerald-300 hover:shadow-xs"
        >
          <span className="inline-flex rounded-xl bg-emerald-50 p-2.5 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
            <Users className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Quỹ Cá Nhân &amp; Cặp Đôi
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Tách biệt khoản thu chi riêng và quỹ đóng góp chung.
          </p>
        </button>

        <button
          onClick={() => (user ? onNavigate('fund') : onOpenAuth('register'))}
          className="group rounded-2xl border border-stone-200 bg-white p-5 text-left transition hover:border-emerald-300 hover:shadow-xs"
        >
          <span className="inline-flex rounded-xl bg-sky-50 p-2.5 text-sky-700 transition group-hover:bg-sky-600 group-hover:text-white">
            <PiggyBank className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Hạn Mức Từ 0 ₫
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Tự cập nhật ngân sách từng hạng mục theo thực tế.
          </p>
        </button>

        <button
          onClick={() => (user ? onNavigate('rewards') : onOpenAuth('login'))}
          className="group rounded-2xl border border-stone-200 bg-white p-5 text-left transition hover:border-amber-300 hover:shadow-xs"
        >
          <span className="inline-flex rounded-xl bg-amber-50 p-2.5 text-amber-600 transition group-hover:bg-amber-500 group-hover:text-white">
            <Coins className="h-5 w-5" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-slate-900">
            Điểm Danh Tích Xu
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Giữ chuỗi 7 ngày, làm nhiệm vụ và mở khóa huy hiệu.
          </p>
        </button>
      </section>
    </div>
  );
}
