import React, { useEffect, useState } from 'react';
import { X, PlusCircle } from 'lucide-react';
import { api, formatAmountInput, parseAmountInput } from '../api';

const QUICK_AMOUNTS = [20000, 50000, 100000, 200000, 500000];

export default function QuickEntryModal({
  category,
  fundType,
  defaultDate,
  contributorOptions,
  onClose,
  onSaved,
}) {
  const options =
    contributorOptions && contributorOptions.length > 0
      ? contributorOptions
      : ['Mình', 'Người ấy', 'Quỹ chung'];
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(defaultDate || new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('Chuyển khoản');
  const [contributor, setContributor] = useState(
    fundType === 'couple' ? 'Quỹ chung' : options[0]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setContributor(fundType === 'couple' ? (type === 'income' ? options[0] : 'Quỹ chung') : options[0]);
  }, [fundType, type]);

  if (!category) return null;

  const Icon = category.icon;

  const handleQuickAdd = (val) => {
    const current = parseAmountInput(amount);
    setAmount(formatAmountInput(current + val));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const numAmount = parseAmountInput(amount);
    if (!numAmount || numAmount <= 0) {
      setError('Vui lòng nhập số tiền lớn hơn 0.');
      return;
    }

    setSaving(true);
    try {
      await api.createTransaction({
        date,
        description: description.trim() || category.name,
        amount: numAmount,
        type,
        fund_type: fundType,
        contributor,
        category: type === 'expense' ? category.name : null,
        payment_method: paymentMethod,
      });
      onSaved(category.name, numAmount, type);
      onClose();
    } catch (err) {
      setError(err.message || 'Không thể lưu giao dịch.');
    } finally {
      setSaving(false);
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
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              {Icon && <Icon className="h-5 w-5" />}
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">{category.name}</h3>
              <p className="text-xs text-slate-500">
                {fundType === 'couple' ? 'Quỹ Cặp Đôi' : 'Quỹ Cá Nhân'}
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

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Expense / Income Toggle */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-rose-50 p-1">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                type === 'expense'
                  ? 'bg-white text-red-600 shadow-xs'
                  : 'text-slate-500 hover:text-rose-600'
              }`}
            >
              Chi tiêu
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                type === 'income'
                  ? 'bg-white text-pink-600 shadow-xs'
                  : 'text-slate-500 hover:text-rose-600'
              }`}
            >
              {fundType === 'couple' ? 'Đóng góp quỹ' : 'Thu nhập'}
            </button>
          </div>

          {/* Amount + Quick Add Chips */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Số tiền (VNĐ)
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                autoFocus
                required
                value={amount}
                onChange={(e) => setAmount(formatAmountInput(e.target.value))}
                placeholder="VD: 200.000"
                className="w-full rounded-xl border border-rose-200 py-2.5 pl-3.5 pr-10 text-base font-bold text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
              />
              <span className="pointer-events-none absolute right-3.5 top-2.5 text-sm font-bold text-rose-500">
                ₫
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleQuickAdd(v)}
                  className="rounded-lg border border-rose-100 bg-[#FFF7F8] px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  +{v / 1000}k
                </button>
              ))}
            </div>
          </div>

          {/* Note / Description */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Ghi chú (tùy chọn)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={`Mặc định: ${category.name}`}
              className="w-full rounded-xl border border-rose-100 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-100"
            />
          </div>

          {/* Date, Payment Method & Contributor */}
          <div className={`grid gap-2.5 ${fundType === 'couple' ? 'grid-cols-3' : 'grid-cols-2'}`}>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Ngày</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-rose-100 px-2.5 py-2 text-xs focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Thanh toán</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-rose-100 bg-white px-2.5 py-2 text-xs focus:border-rose-500 focus:outline-none"
              >
                <option value="Chuyển khoản">Chuyển khoản</option>
                <option value="Tiền mặt">Tiền mặt</option>
                <option value="Ví điện tử">Ví điện tử</option>
                <option value="Thẻ ngân hàng">Thẻ ngân hàng</option>
              </select>
            </div>

            {fundType === 'couple' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Ai chi/góp</label>
                <select
                  value={contributor}
                  onChange={(e) => setContributor(e.target.value)}
                  className="w-full rounded-xl border border-rose-100 bg-white px-2.5 py-2 text-xs focus:border-rose-500 focus:outline-none"
                >
                  {options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
          >
            <PlusCircle className="h-4 w-4" />
            {saving ? 'Đang lưu...' : 'Lưu giao dịch'}
          </button>
        </form>
      </div>
    </div>
  );
}
