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
      {/* Main Poster Hero Banner (Pink / White / Red) */}
      <section className="relative overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-rose-50 via-white to-pink-50 shadow-xs">
        <div className="grid grid-cols-1 items-center gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
          {/* Left Copy */}
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-rose-600 shadow-2xs ring-1 ring-rose-200">
              <PiggyBank className="h-3.5 w-3.5" />
              Sổ chi tiêu &amp; tiết kiệm hằng ngày
            </span>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              Quản lý quỹ gọn gàng.
              <br />
              <span className="text-rose-600">Tích xu đều đặn mỗi ngày.</span>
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
                    className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700"
                  >
                    Mở Sổ Quỹ ngay
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onNavigate('rewards')}
                    className="inline-flex items-center gap-2 rounded-2xl border border-pink-200 bg-pink-50 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-pink-100"
                  >
                    <Coins className="h-4 w-4" />
                    Điểm danh tích xu
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700"
                  >
                    Bắt đầu miễn phí
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onNavigate('about')}
                    className="rounded-2xl border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                  >
                    Tìm hiểu thêm
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Custom Poster Artwork */}
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-md">
              <img
                src="/images/hero-poster.jpg"
                alt="Sổ Quỹ Poster"
                className="aspect-16/10 w-full object-cover"
              />
              {/* Floating mini status chips */}
              <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs backdrop-blur-xs">
                  <Wallet className="h-3.5 w-3.5 text-rose-600" />
                  Quỹ Cá Nhân
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs backdrop-blur-xs">
                  <Heart className="h-3.5 w-3.5 text-red-600" />
                  Quỹ Cặp Đôi
                </span>
              </div>
              <div className="absolute right-3 top-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-xs font-extrabold text-white shadow-xs">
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
          onClick={() => onNavigate('fund')}
          className="group rounded-2xl border border-rose-100 bg-white p-5 text-left transition hover:border-rose-300 hover:shadow-xs"
        >
          <span className="inline-flex rounded-xl bg-rose-50 p-2.5 text-rose-600 transition group-hover:bg-rose-600 group-hover:text-white">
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
          onClick={() => onNavigate('fund')}
          className="group rounded-2xl border border-rose-100 bg-white p-5 text-left transition hover:border-rose-300 hover:shadow-xs"
        >
          <span className="inline-flex rounded-xl bg-pink-50 p-2.5 text-pink-600 transition group-hover:bg-pink-600 group-hover:text-white">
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
          onClick={() => onNavigate('rewards')}
          className="group rounded-2xl border border-rose-100 bg-white p-5 text-left transition hover:border-red-300 hover:shadow-xs"
        >
          <span className="inline-flex rounded-xl bg-red-50 p-2.5 text-red-600 transition group-hover:bg-red-600 group-hover:text-white">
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
