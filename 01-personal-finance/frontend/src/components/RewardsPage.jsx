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

const GUEST_WEEK_PLAN = [10, 15, 20, 25, 30, 40, 100];
const GUEST_MISSIONS = [
  { key: 'm1', title: 'Điểm danh hôm nay', reward_coins: 10, reward_points: 10 },
  { key: 'm2', title: 'Ghi ít nhất 1 giao dịch hôm nay', reward_coins: 15, reward_points: 20 },
  { key: 'm3', title: 'Đặt hạn mức cho 1 hạng mục', reward_coins: 20, reward_points: 25 },
];
const GUEST_BADGES = [
  { key: 'starter_piggy', name: 'Heo Đất Tân Thủ', cost: 30, icon: 'piggy' },
  { key: 'streak_keeper', name: 'Giữ Lửa Kỷ Luật', cost: 80, icon: 'flame' },
  { key: 'couple_goal', name: 'Quỹ Đôi Gắn Kết', cost: 120, icon: 'heart' },
  { key: 'saving_master', name: 'Cao Thủ Tiết Kiệm', cost: 200, icon: 'trophy' },
];

export default function RewardsPage({ user, onOpenAuth, onUserUpdated }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadRewards = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.getRewardsStatus();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setLoading(true);
      loadRewards();
    } else {
      setLoading(false);
    }
  }, [user, loadRewards]);

  const handleCheckin = async () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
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

  const weekPlan = user
    ? data?.week_plan || []
    : GUEST_WEEK_PLAN.map((coins, i) => ({
        day: i + 1,
        coins,
        claimed: false,
        is_today: i === 0,
      }));
  const missions = user ? data?.missions || [] : GUEST_MISSIONS;
  const badges = user ? data?.badges || [] : GUEST_BADGES;

  return (
    <div className="space-y-5">
      {!user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs">
          <p className="font-medium text-rose-900">
            Đăng nhập để lưu chuỗi điểm danh, nhận xu và mở khóa huy hiệu tiết kiệm.
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAuth('login')}
              className="rounded-xl bg-rose-600 px-3.5 py-1.5 font-semibold text-white hover:bg-rose-700"
            >
              Đăng nhập
            </button>
            <button
              onClick={() => onOpenAuth('register')}
              className="rounded-xl border border-rose-200 bg-white px-3.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-50"
            >
              Đăng ký
            </button>
          </div>
        </div>
      )}

      {message && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Top 3 Stat Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-rose-100 bg-white p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Xu tích lũy</p>
            <p className="mt-1 text-2xl font-extrabold text-rose-600">
              {user ? data?.coins || 0 : 0} xu
            </p>
          </div>
          <span className="rounded-2xl bg-rose-50 p-3 text-rose-600">
            <Coins className="h-6 w-6" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-pink-100 bg-white p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Điểm kỷ luật</p>
            <p className="mt-1 text-2xl font-extrabold text-pink-600">
              {user ? data?.points || 0 : 0} điểm
            </p>
          </div>
          <span className="rounded-2xl bg-pink-50 p-3 text-pink-600">
            <Star className="h-6 w-6" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-red-100 bg-white p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Chuỗi điểm danh</p>
            <p className="mt-1 text-2xl font-extrabold text-red-600">
              {user ? data?.streak_days || 0 : 0} ngày
            </p>
          </div>
          <span className="rounded-2xl bg-red-50 p-3 text-red-600">
            <Flame className="h-6 w-6" />
          </span>
        </div>
      </div>

      {/* 7-Day Daily Check-in */}
      <div className="rounded-3xl border border-rose-100 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Điểm danh hằng ngày</h2>
            <p className="text-xs text-slate-500">Giữ chuỗi 7 ngày nhận thưởng lớn +100 xu</p>
          </div>
          <button
            onClick={handleCheckin}
            disabled={busy || (user && data?.checked_in_today)}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
              user && data?.checked_in_today
                ? 'bg-rose-50 text-rose-300 cursor-not-allowed'
                : 'bg-rose-600 text-white hover:bg-rose-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {user && data?.checked_in_today ? 'Đã điểm danh hôm nay' : 'Điểm danh nhận xu'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2">
          {weekPlan.map((item) => (
            <div
              key={item.day}
              className={`flex flex-col items-center rounded-2xl border p-2.5 text-center transition ${
                item.claimed
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : item.is_today
                  ? 'border-red-300 bg-red-50 text-red-700 ring-2 ring-rose-200'
                  : 'border-rose-100 bg-[#FFF7F8] text-slate-500'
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
        <div className="rounded-3xl border border-rose-100 bg-white p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2">
            <Gift className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900">Nhiệm vụ hôm nay</h2>
          </div>

          <div className="space-y-2.5">
            {missions.map((m) => (
              <div
                key={m.key}
                className="flex items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-[#FFF7F8] px-3.5 py-3"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-800">{m.title}</p>
                  <p className="mt-0.5 text-[11px] text-rose-600">
                    +{m.reward_coins} xu · +{m.reward_points} điểm
                  </p>
                </div>

                {!user ? (
                  <button
                    onClick={() => onOpenAuth('login')}
                    className="rounded-xl border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Đăng nhập
                  </button>
                ) : m.claimed ? (
                  <span className="rounded-xl bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
                    Đã nhận
                  </span>
                ) : m.completed && !m.auto ? (
                  <button
                    onClick={() => handleClaimMission(m.key)}
                    disabled={busy}
                    className="rounded-xl bg-red-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-red-700"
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
        <div className="rounded-3xl border border-rose-100 bg-white p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-red-600" />
            <h2 className="text-sm font-bold text-slate-900">Đổi Huy hiệu Tiết kiệm</h2>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {badges.map((b) => {
              const Icon = BADGE_ICONS[b.icon] || Trophy;
              const canBuy = user && (data?.coins || 0) >= b.cost;
              return (
                <div
                  key={b.key}
                  className={`flex flex-col justify-between rounded-2xl border p-3.5 ${
                    b.unlocked
                      ? 'border-rose-200 bg-rose-50'
                      : 'border-rose-100 bg-[#FFF7F8]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-xl p-2 ${
                        b.unlocked
                          ? 'bg-rose-600 text-white'
                          : 'bg-white text-rose-500'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{b.name}</p>
                      <p className="text-[11px] text-rose-600">{b.cost} xu</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    {!user ? (
                      <button
                        onClick={() => onOpenAuth('login')}
                        className="inline-flex w-full items-center justify-center gap-1 rounded-xl border border-rose-200 bg-white py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Lock className="h-3 w-3" />
                        Đổi {b.cost} xu
                      </button>
                    ) : b.unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đã sở hữu
                      </span>
                    ) : (
                      <button
                        onClick={() => handleUnlockBadge(b.key)}
                        disabled={busy || !canBuy}
                        className={`inline-flex w-full items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                          canBuy
                            ? 'bg-rose-600 text-white hover:bg-rose-700'
                            : 'bg-rose-100 text-rose-300 cursor-not-allowed'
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
