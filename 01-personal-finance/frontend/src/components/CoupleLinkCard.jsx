import React, { useState } from 'react';
import {
  Heart,
  Link2,
  Copy,
  Check,
  UserPlus,
  Mail,
  KeyRound,
  X,
} from 'lucide-react';
import { api } from '../api';

export function IncomingCoupleInvites({ coupleStatus, onChanged }) {
  const [busy, setBusy] = useState(false);
  const incoming = coupleStatus?.incoming_invites || [];

  if (!incoming.length) return null;

  const handleAccept = async (code) => {
    setBusy(true);
    try {
      await api.joinCouple(code);
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const handleDecline = async (groupId) => {
    setBusy(true);
    try {
      await api.declineCoupleInvite(groupId);
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      {incoming.map((inv) => (
        <div
          key={inv.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-xs"
        >
          <div className="flex items-center gap-2.5">
            <Heart className="h-4 w-4 shrink-0 text-red-600" />
            <p className="text-red-900">
              <strong>{inv.inviter_name}</strong> ({inv.inviter_email}) mời bạn dùng chung
              Quỹ Cặp Đôi
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleAccept(inv.invite_code)}
              disabled={busy}
              className="rounded-xl bg-red-600 px-3.5 py-1.5 font-semibold text-white hover:bg-red-700"
            >
              Chấp nhận
            </button>
            <button
              type="button"
              onClick={() => handleDecline(inv.id)}
              disabled={busy}
              className="rounded-xl border border-red-200 bg-white px-3 py-1.5 font-semibold text-red-700 hover:bg-red-50"
            >
              Từ chối
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CoupleLinkModal({ coupleStatus, onClose, onChanged }) {
  const [tab, setTab] = useState('invite'); // 'invite' | 'join'
  const [partnerEmail, setPartnerEmail] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const pending = coupleStatus?.status === 'pending' ? coupleStatus.group : null;

  const handleCreateInvite = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMsg('');
    try {
      const res = await api.createCoupleInvite(partnerEmail.trim());
      setMsg(
        res.invited_email
          ? `Đã gửi lời mời tới ${res.invited_email} (Mã: ${res.invite_code}).`
          : `Đã tạo mã mời ${res.invite_code}.`
      );
      setPartnerEmail('');
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setBusy(true);
    setError('');
    setMsg('');
    try {
      await api.joinCouple(joinCode.trim());
      onChanged();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCancelPending = async () => {
    setBusy(true);
    try {
      await api.unlinkCouple();
      setMsg('');
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-rose-100 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-red-600">
              <Link2 className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Liên kết với người ấy
              </h3>
              <p className="text-xs text-slate-500">
                Dùng chung Quỹ Cặp Đôi trên 2 tài khoản
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-rose-50 p-1">
          <button
            type="button"
            onClick={() => {
              setTab('invite');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              tab === 'invite'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-500 hover:text-rose-600'
            }`}
          >
            Thêm Email người ấy
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('join');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              tab === 'join'
                ? 'bg-white text-red-600 shadow-xs'
                : 'text-slate-500 hover:text-red-600'
            }`}
          >
            Nhập mã mời
          </button>
        </div>

        {msg && (
          <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
            {msg}
          </div>
        )}
        {error && (
          <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {tab === 'invite' ? (
          pending ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-[#FFF7F8] px-4 py-3">
                <div>
                  <p className="text-[11px] text-slate-500">Mã mời của bạn</p>
                  <p className="text-xl font-extrabold tracking-wider text-red-600">
                    {pending.invite_code}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyCode(pending.invite_code)}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Đã chép' : 'Sao chép'}
                </button>
              </div>
              {pending.invited_email && (
                <p className="text-xs text-slate-600">
                  Đang chờ xác nhận từ: <strong>{pending.invited_email}</strong>
                </p>
              )}
              <button
                type="button"
                onClick={handleCancelPending}
                disabled={busy}
                className="w-full rounded-xl border border-rose-200 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                Hủy lời mời &amp; nhập email khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleCreateInvite} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Email tài khoản người ấy
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-rose-400" />
                  <input
                    type="email"
                    autoFocus
                    required
                    value={partnerEmail}
                    onChange={(e) => setPartnerEmail(e.target.value)}
                    placeholder="nguoiay@example.com"
                    className="w-full rounded-xl border border-rose-200 py-2.5 pl-9 pr-3 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                <UserPlus className="h-4 w-4" />
                {busy ? 'Đang gửi...' : 'Gửi lời mời liên kết'}
              </button>
            </form>
          )
        ) : (
          <form onSubmit={handleJoin} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Mã mời từ người ấy
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-rose-400" />
                <input
                  type="text"
                  autoFocus
                  required
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="VD: SQ-8A2K"
                  className="w-full rounded-xl border border-rose-200 py-2.5 pl-9 pr-3 text-sm font-bold uppercase tracking-wider focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy || !joinCode.trim()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              <Heart className="h-4 w-4" />
              {busy ? 'Đang kết nối...' : 'Kết nối ngay'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
