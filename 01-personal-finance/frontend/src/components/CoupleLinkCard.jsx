import React, { useState } from 'react';
import {
  Heart,
  Link2,
  Copy,
  Check,
  UserPlus,
  Unlink,
  Mail,
  KeyRound,
} from 'lucide-react';
import { api } from '../api';

export default function CoupleLinkCard({ coupleStatus, onChanged }) {
  const [partnerEmail, setPartnerEmail] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  if (!coupleStatus) return null;

  const handleCreateInvite = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMsg('');
    try {
      const res = await api.createCoupleInvite(partnerEmail.trim());
      setMsg(
        res.invited_email
          ? `Đã tạo mã mời ${res.invite_code} cho ${res.invited_email}.`
          : `Đã tạo mã mời ${res.invite_code}. Gửi mã này cho người ấy để kết nối!`
      );
      setPartnerEmail('');
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (codeToUse) => {
    const code = (codeToUse || joinCode).trim();
    if (!code) return;
    setBusy(true);
    setError('');
    setMsg('');
    try {
      await api.joinCouple(code);
      setJoinCode('');
      setMsg('Đã liên kết Quỹ Cặp Đôi thành công!');
      onChanged();
    } catch (err) {
      setError(err.message);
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

  const handleUnlink = async () => {
    setBusy(true);
    setError('');
    setMsg('');
    try {
      await api.unlinkCouple();
      setMsg('Đã hủy liên kết Quỹ Cặp Đôi.');
      onChanged();
    } catch (err) {
      setError(err.message);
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

  // State 1: Already linked with partner
  if (coupleStatus.status === 'active' && coupleStatus.group?.partner) {
    const partner = coupleStatus.group.partner;
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-white px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-red-600">
            <Heart className="h-4 w-4 fill-red-600" />
          </span>
          <div>
            <p className="text-xs font-bold text-slate-900">
              Đang dùng chung với{' '}
              <span className="text-red-600">{partner.full_name}</span>
            </p>
            <p className="text-[11px] text-slate-500">
              {partner.email} · Dữ liệu Quỹ Cặp Đôi tự động đồng bộ 2 chiều
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleUnlink}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
        >
          <Unlink className="h-3.5 w-3.5" />
          Hủy liên kết
        </button>
      </div>
    );
  }

  // State 2: Not linked yet (may have pending invite code or incoming invites)
  const pending = coupleStatus.status === 'pending' ? coupleStatus.group : null;
  const incoming = coupleStatus.incoming_invites || [];

  return (
    <div className="space-y-3">
      {/* Incoming Invites by Email */}
      {incoming.map((inv) => (
        <div
          key={inv.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-xs"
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
              onClick={() => handleJoin(inv.invite_code)}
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

      {msg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-800">
          {msg}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Link Box: Create Invite Code/Email OR Enter Code */}
      <div className="rounded-3xl border border-rose-100 bg-white p-5">
        <div className="mb-3.5 flex items-center gap-2">
          <Link2 className="h-4 w-4 text-red-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Liên kết với người ấy
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Left: Create Invite Code / Invite by Email */}
          <div className="rounded-2xl border border-rose-100 bg-[#FFF7F8] p-4">
            <p className="text-xs font-bold text-slate-800">Cách 1: Tạo mã mời / Gửi email</p>

            {pending ? (
              <div className="mt-3 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-white px-3.5 py-2.5">
                  <div>
                    <p className="text-[11px] text-slate-500">Mã mời của bạn</p>
                    <p className="text-lg font-extrabold tracking-wider text-red-600">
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
                  <p className="text-[11px] text-slate-500">
                    Đang chờ xác nhận từ: <strong>{pending.invited_email}</strong>
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleUnlink}
                  disabled={busy}
                  className="text-[11px] font-semibold text-rose-600 hover:underline"
                >
                  Hủy mã mời này
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateInvite} className="mt-2.5 space-y-2.5">
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-rose-400" />
                  <input
                    type="email"
                    value={partnerEmail}
                    onChange={(e) => setPartnerEmail(e.target.value)}
                    placeholder="Email người ấy (bỏ trống nếu chỉ lấy mã)"
                    className="w-full rounded-xl border border-rose-100 bg-white py-2 pl-8 pr-3 text-xs focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Tạo mã mời
                </button>
              </form>
            )}
          </div>

          {/* Right: Join by Invite Code */}
          <div className="rounded-2xl border border-rose-100 bg-[#FFF7F8] p-4">
            <p className="text-xs font-bold text-slate-800">Cách 2: Nhập mã mời từ người ấy</p>
            <div className="mt-2.5 space-y-2.5">
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-rose-400" />
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Nhập mã (VD: SQ-8A2K)"
                  className="w-full rounded-xl border border-rose-100 bg-white py-2 pl-8 pr-3 text-xs font-semibold uppercase tracking-wide focus:border-red-500 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => handleJoin()}
                disabled={busy || !joinCode.trim()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-600 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                <Heart className="h-3.5 w-3.5" />
                Kết nối ngay
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
