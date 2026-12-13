import React, { useEffect, useState } from 'react';
import { Sparkles, PlusCircle } from 'lucide-react';
import { api } from '../api';

export default function TransactionForm({ categories, onCreated }) {
  const today = new Date().toISOString().slice(0, 10);
  const [type, setType] = useState('expense');
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Chuyển khoản');

  const [prediction, setPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Debounced live ML auto-categorization preview
  useEffect(() => {
    const trimmed = description.trim();
    if (trimmed.length < 3) {
      setPrediction(null);
      return;
    }

    const timer = setTimeout(async () => {
      setPredicting(true);
      try {
        const res = await api.predictCategory(trimmed, type);
        setPrediction(res);
      } catch {
        setPrediction(null);
      } finally {
        setPredicting(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [description, type]);

  const activeCategories =
    type === 'income' ? categories.income || [] : categories.expense || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const numAmount = Number(amount);
    if (!description.trim() || !numAmount || numAmount <= 0) {
      setError('Vui lòng nhập mô tả và số tiền hợp lệ.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createTransaction({
        date,
        description: description.trim(),
        amount: numAmount,
        type,
        category: category || null,
        payment_method: paymentMethod,
      });
      setDescription('');
      setAmount('');
      setCategory('');
      setPrediction(null);
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Thêm Giao dịch Mới
          </h2>
          <p className="text-xs text-slate-500">
            Để trống danh mục để mô hình ML tự động phân loại
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          AI Auto-Tag
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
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
            Chi tiêu (Expense)
          </button>
          <button
            type="button"
            onClick={() => {
              setType('income');
              setCategory('');
            }}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              type === 'income'
                ? 'bg-white text-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Thu nhập (Income)
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Mô tả giao dịch
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              type === 'expense'
                ? 'VD: Phở bò tái nạm, GrabBike đi học, Đóng tiền mạng FPT...'
                : 'VD: Lương thực tập tháng 12, Dạy gia sư Python...'
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />

          {/* Live ML prediction box */}
          {(predicting || prediction) && (
            <div className="mt-2 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
              {predicting ? (
                <p className="text-xs text-indigo-600">Đang phân tích văn bản bằng ML...</p>
              ) : (
                prediction && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-indigo-900">
                        ML gợi ý:{' '}
                        <strong className="text-indigo-700">{prediction.category}</strong>
                      </span>
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 font-semibold text-white">
                        {Math.round(prediction.confidence * 100)}% tin cậy
                      </span>
                    </div>
                    <div className="space-y-1">
                      {prediction.top_predictions.map((p) => (
                        <div key={p.category} className="flex items-center gap-2 text-[11px]">
                          <span className="w-28 truncate text-slate-600">{p.category}</span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-indigo-100">
                            <div
                              className="h-full rounded-full bg-indigo-500"
                              style={{ width: `${Math.round(p.probability * 100)}%` }}
                            />
                          </div>
                          <span className="w-9 text-right font-medium text-slate-600">
                            {Math.round(p.probability * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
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
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Ngày giao dịch
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Danh mục (tùy chọn)
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="">✨ Tự động (ML chọn)</option>
              {activeCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Phương thức
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="Chuyển khoản">Chuyển khoản</option>
              <option value="Tiền mặt">Tiền mặt</option>
              <option value="Ví điện tử">Ví điện tử</option>
              <option value="Thẻ ngân hàng">Thẻ ngân hàng</option>
            </select>
          </div>
        </div>

        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <PlusCircle className="h-4 w-4" />
          {submitting ? 'Đang lưu...' : 'Thêm giao dịch'}
        </button>
      </form>
    </div>
  );
}
