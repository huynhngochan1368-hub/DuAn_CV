import React, { useState } from 'react';
import { Mail, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../api';

export default function ContactPage({ user }) {
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.submitContact({
        full_name: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'Không thể gửi tin nhắn.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl py-4">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Liên hệ
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Góp ý tính năng hoặc cần hỗ trợ, nhắn cho Sổ Quỹ tại đây.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Contact Info Cards */}
        <div className="space-y-3 lg:col-span-5">
          <div className="flex items-start gap-3.5 rounded-2xl border border-rose-100 bg-white p-4">
            <span className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">Email hỗ trợ</p>
              <p className="mt-0.5 text-xs text-slate-500">hotro@soquy.vn</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-2xl border border-rose-100 bg-white p-4">
            <span className="rounded-xl bg-pink-50 p-2.5 text-pink-600">
              <Clock className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">Thời gian phản hồi</p>
              <p className="mt-0.5 text-xs text-slate-500">Thứ 2 – Thứ 7 · 08:00 – 21:00</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-2xl border border-rose-100 bg-white p-4">
            <span className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <MapPin className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900">Địa điểm</p>
              <p className="mt-0.5 text-xs text-slate-500">TP. Hồ Chí Minh, Việt Nam</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-3xl border border-rose-100 bg-white p-6 lg:col-span-7">
          {sent ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                Đã gửi tin nhắn thành công!
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Cảm ơn bạn đã liên hệ, mình sẽ phản hồi sớm nhất.
              </p>
              <button
                onClick={() => setSent(false)}
                className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Gửi tin nhắn khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full rounded-xl border border-rose-100 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ban@example.com"
                    className="w-full rounded-xl border border-rose-100 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Chủ đề
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Góp ý giao diện / Hỏi về tính năng..."
                  className="w-full rounded-xl border border-rose-100 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Nội dung
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Nhập nội dung cần trao đổi..."
                  className="w-full resize-none rounded-xl border border-rose-100 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Đang gửi...' : 'Gửi tin nhắn'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
