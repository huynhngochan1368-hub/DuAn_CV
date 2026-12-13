import React, { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { api } from '../api';

export default function TransactionForm({ categories, fundType, onCreated }) {
  const today = new Date().toISOString().slice(0, 10);
  const [type, setType] = useState('expense');
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Chuyển khoản');
  const [contributor, setContributor] = useState(fundType === 'couple' ? 'Quỹ chung' : 'Mình');

  const [suggestedCategory, setSuggestedCategory] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setContributor(fundType === 'couple' ? (type === 'income' ? 'Mình' : 'Quỹ chung') : 'Mình');
  }, [fundType, type]);

  // Subtle background category suggestion without noisy AI branding
  useEffect(() => {
    const trimmed = description.trim();
    if (trimmed.length < 3) {
      setSuggestedCategory('');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.predictCategory(trimmed, type);
        setSuggestedCategory(res.category || '');
      } catch {
        setSuggestedCategory('');
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [description, type]);

  const activeCategories =
    type === 'income' ? categories.income || [] : categories.expense || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const numAmount = Number(amount);
    if (!description.trim() || !numAmount || numAmount <= 0) {
      setError('Vui lòng nhập nội dung và số tiền hợp lệ.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createTransaction({
        date,
        description: description.trim(),
        amount: numAmount,
        type,
        fund_type: fundType,
        contributor,
        category: category || null,
        payment_method: paymentMethod,
      });
      setDescription('');
      setAmount('');
      setCategory('');
      setSuggestedCategory('');
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Ghi chép Giao dịch ({fundType === 'couple' ? 'Quỹ cặp đôi' : 'Quỹ cá nhân'})
        </h2>
        <p className="text-xs text-slate-500">
          Nhập nội dung giao dịch, hệ thống sẽ tự gợi ý hạng mục phù hợp
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setType('expense');
              setCategory('');
            }}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              type === 'expense'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Chi tiêu
          </button>
          <button
            type="button"
            onClick={() => {
              setType('income');
              setCategory('');
            }}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              type === 'income'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {fundType === 'couple' ? 'Đóng góp quỹ' : 'Thu nhập'}
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Nội dung giao dịch
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              fundType === 'couple'
                ? type === 'income'
                  ? 'VD: Góp quỹ cặp đôi tháng 12...'
                  : 'VD: Ăn lẩu cuối tuần, Xem phim CGV...'
                : type === 'income'
                ? 'VD: Lương tháng 12, Dạy gia sư...'
                : 'VD: Phở bò, Đổ xăng, Tiền trọ...'
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
          {suggestedCategory && !category && (
            <p className="mt-1.5 text-[11px] text-slate-500">
              Gợi ý tự động:{' '}
              <span className="font-semibold text-teal-700">{suggestedCategory}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Số tiền (VNĐ)
            </label>
            <input
              type="number"
              min="1000"
              step="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="50000"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Ngày
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>

        <div className={`grid gap-3 ${fundType === 'couple' ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Hạng mục
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">Tự phân loại</option>
              {activeCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Thanh toán
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="Chuyển khoản">Chuyển khoản</option>
              <option value="Tiền mặt">Tiền mặt</option>
              <option value="Ví điện tử">Ví điện tử</option>
              <option value="Thẻ ngân hàng">Thẻ ngân hàng</option>
            </select>
          </div>

          {fundType === 'couple' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Người thực hiện
              </label>
              <select
                value={contributor}
                onChange={(e) => setContributor(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="Mình">Mình</option>
                <option value="Người ấy">Người ấy</option>
                <option value="Quỹ chung">Quỹ chung</option>
              </select>
            </div>
          )}
        </div>

        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
        >
          <PlusCircle className="h-4 w-4" />
          {submitting ? 'Đang lưu...' : 'Lưu giao dịch'}
        </button>
      </form>
    </div>
  );
}
