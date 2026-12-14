import React, { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { api, formatVND, formatAmountInput, parseAmountInput } from '../api';

const PERIOD_LABEL = {
  day: 'ngày',
  week: 'tuần',
  month: 'tháng',
  year: 'năm',
};

export default function BudgetTracker({ breakdown, fundType, period = 'month', onUpdated }) {
  const [editingCat, setEditingCat] = useState(null);
  const [limitValue, setLimitValue] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = (item) => {
    setEditingCat(item.category);
    const val = Math.round(item.monthly_limit || 0);
    setLimitValue(val > 0 ? formatAmountInput(val) : '');
  };

  const handleSave = async (category) => {
    const num = parseAmountInput(limitValue);
    if (Number.isNaN(num) || num < 0) return;
    setSaving(true);
    try {
      await api.updateBudget(fundType, category, num);
      setEditingCat(null);
      onUpdated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Chi tiêu &amp; Hạn mức Theo Danh mục ({PERIOD_LABEL[period] || 'tháng'})
          </h2>
          <p className="text-xs text-slate-500">
            Mặc định 0 ₫ — nhấn nút sửa để đặt hạn mức chính thức cho từng danh mục
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {(breakdown || []).map((item) => {
          const isUnset = item.monthly_limit <= 0 || item.status === 'unset';
          const pct = isUnset ? 0 : Math.min(item.utilization, 100);
          const barColor =
            item.status === 'over'
              ? 'bg-red-600'
              : item.status === 'warning'
              ? 'bg-rose-400'
              : 'bg-pink-500';
          const badgeColor =
            item.status === 'over'
              ? 'bg-red-50 text-red-700'
              : item.status === 'warning'
              ? 'bg-rose-50 text-rose-700'
              : isUnset
              ? 'bg-rose-50/60 text-slate-400 hover:bg-rose-100 hover:text-rose-600'
              : 'bg-pink-50 text-pink-700';

          return (
            <div key={item.category} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="truncate font-medium text-slate-800">{item.category}</span>
                  {isUnset ? (
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium transition ${badgeColor}`}
                      title="Bấm để đặt mục tiêu chi tiêu"
                    >
                      Chưa đặt
                    </button>
                  ) : (
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeColor}`}>
                      {item.status === 'over'
                        ? `Vượt mức · ${item.utilization}%`
                        : `Đã đặt · ${item.utilization}%`}
                    </span>
                  )}
                </div>

                {editingCat === item.category ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoFocus
                      value={limitValue}
                      onChange={(e) => setLimitValue(formatAmountInput(e.target.value))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSave(item.category);
                        if (e.key === 'Escape') setEditingCat(null);
                      }}
                      className="w-28 rounded-lg border border-rose-200 px-2 py-1 text-right text-xs font-semibold focus:border-rose-500 focus:outline-none"
                      placeholder="VD: 1.000.000"
                    />
                    <button
                      onClick={() => handleSave(item.category)}
                      disabled={saving}
                      className="rounded-lg bg-rose-600 p-1 text-white hover:bg-rose-700"
                      title="Lưu hạn mức"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingCat(null)}
                      className="rounded-lg bg-rose-50 p-1 text-slate-600 hover:bg-rose-100"
                      title="Hủy"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-slate-500">
                    <span>
                      <strong className="text-slate-800">{formatVND(item.amount)}</strong>
                      {' / '}
                      <span className={isUnset ? 'text-slate-400' : 'text-slate-600'}>
                        {formatVND(item.budget_limit)}
                      </span>
                    </span>
                    <button
                      onClick={() => startEdit(item)}
                      className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Cập nhật hạn mức tháng"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-rose-50">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
