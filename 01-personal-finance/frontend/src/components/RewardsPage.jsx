import React, { useCallback, useEffect, useState } from 'react';
import {
  Coins,
  Flame,
  Star,
  CheckCircle2,
  Gift,
  PiggyBank,
  Heart,
  Trophy,
  Lock,
} from 'lucide-react';
import { api } from '../api';

const BADGE_ICONS = {
  piggy: PiggyBank,
  flame: Flame,
  heart: Heart,
  trophy: Trophy,
};

export default function RewardsPage({ onUserUpdated }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadRewards = useCallback(async () => {
    try {
      const res = await api.getRewardsStatus();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRewards();
  }, [loadRewards]);

  const handleCheckin = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await api.dailyCheckin();
      setMessage(
        `Điểm danh thành công! +${res.coins_earned} xu & +${res.points_earned} điểm (Chuỗi ${res.streak_days} ngày).`
      );
      if (res.user) onUserUpdated(res.user);
      loadRewards();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleClaimMission = async (missionKey) => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await api.claimMission(missionKey);
      setMessage(`Nhận thưởng thành công! +${res.coins_earned} xu & +${res.points_earned} điểm.`);
      if (res.user) onUserUpdated(res.user);
      loadRewards();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUnlockBadge = async (badgeKey) => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const res = await api.unlockBadge(badgeKey);
      setMessage(`Đã mở khóa huy hiệu "${res.badge.name}" (+30 điểm)!`);
      if (res.user) onUserUpdated(res.user);
      loadRewards();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Đang tải trang tích xu...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {message && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Top 3 Stat Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <div>
            <p className="text-xs font-medium text-amber-800">Xu tích lũy</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-700">
              {data?.coins || 0} xu
            </p>
          </div>
          <span className="rounded-2xl bg-amber-100 p-3 text-amber-600">
            <Coins className="h-6 w-6" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div>
            <p className="text-xs font-medium text-emerald-800">Điểm kỷ luật</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">
              {data?.points || 0} điểm
            </p>
          </div>
          <span className="rounded-2xl bg-emerald-100 p-3 text-emerald-600">
            <Star className="h-6 w-6" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-orange-200 bg-orange-50/70 p-4">
          <div>
            <p className="text-xs font-medium text-orange-800">Chuỗi điểm danh</p>
            <p className="mt-1 text-2xl font-extrabold text-orange-700">
              {data?.streak_days || 0} ngày
            </p>
          </div>
          <span className="rounded-2xl bg-orange-100 p-3 text-orange-600">
            <Flame className="h-6 w-6" />
          </span>
        </div>
      </div>

      {/* 7-Day Daily Check-in */}
      <div className="rounded-3xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Điểm danh hằng ngày</h2>
            <p className="text-xs text-slate-500">Giữ chuỗi 7 ngày nhận thưởng lớn +100 xu</p>
          </div>
          <button
            onClick={handleCheckin}
            disabled={busy || data?.checked_in_today}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
              data?.checked_in_today
                ? 'bg-stone-100 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {data?.checked_in_today ? 'Đã điểm danh hôm nay' : 'Điểm danh nhận xu'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2">
          {(data?.week_plan || []).map((item) => (
            <div
              key={item.day}
              className={`flex flex-col items-center rounded-2xl border p-2.5 text-center transition ${
                item.claimed
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : item.is_today
                  ? 'border-amber-300 bg-amber-50 text-amber-800 ring-2 ring-amber-200'
                  : 'border-stone-200 bg-stone-50 text-slate-500'
              }`}
            >
              <span className="text-[11px] font-medium">Ngày {item.day}</span>
              <span className="mt-1 text-sm font-extrabold">+{item.coins}</span>
              <span className="mt-0.5 text-[10px]">
                {item.claimed ? 'Đã nhận' : item.is_today ? 'Hôm nay' : 'xu'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Missions & Badges */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Daily Missions */}
        <div className="rounded-3xl border border-stone-200 bg-white p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2">
            <Gift className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">Nhiệm vụ hôm nay</h2>
          </div>

          <div className="space-y-2.5">
            {(data?.missions || []).map((m) => (
              <div
                key={m.key}
                className="flex items-center justify-between gap-3 rounded-2xl border border-stone-100 bg-stone-50 px-3.5 py-3"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-800">{m.title}</p>
                  <p className="mt-0.5 text-[11px] text-amber-700">
                    +{m.reward_coins} xu · +{m.reward_points} điểm
                  </p>
                </div>

                {m.claimed ? (
                  <span className="rounded-xl bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    Đã nhận
                  </span>
                ) : m.completed && !m.auto ? (
                  <button
                    onClick={() => handleClaimMission(m.key)}
                    disabled={busy}
                    className="rounded-xl bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-600"
                  >
                    Nhận thưởng
                  </button>
                ) : (
                  <span className="rounded-xl bg-white px-2.5 py-1 text-[11px] font-medium text-slate-400">
                    Chưa xong
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Badges Store */}
        <div className="rounded-3xl border border-stone-200 bg-white p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-bold text-slate-900">Đổi Huy hiệu Tiết kiệm</h2>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(data?.badges || []).map((b) => {
              const Icon = BADGE_ICONS[b.icon] || Trophy;
              const canBuy = (data?.coins || 0) >= b.cost;
              return (
                <div
                  key={b.key}
                  className={`flex flex-col justify-between rounded-2xl border p-3.5 ${
                    b.unlocked
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-stone-200 bg-stone-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-xl p-2 ${
                        b.unlocked
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white text-slate-500'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{b.name}</p>
                      <p className="text-[11px] text-amber-700">{b.cost} xu</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    {b.unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đã sở hữu
                      </span>
                    ) : (
                      <button
                        onClick={() => handleUnlockBadge(b.key)}
                        disabled={busy || !canBuy}
                        className={`inline-flex w-full items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                          canBuy
                            ? 'bg-slate-900 text-white hover:bg-slate-800'
                            : 'bg-stone-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {!canBuy && <Lock className="h-3 w-3" />}
                        Đổi {b.cost} xu
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
