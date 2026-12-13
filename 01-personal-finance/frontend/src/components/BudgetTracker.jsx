import React, { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { api, formatVND } from '../api';

export default function BudgetTracker({ breakdown, fundType, selectedMonth, onUpdated }) {
  const [editingCat, setEditingCat] = useState(null);
  const [limitValue, setLimitValue] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = (item) => {
    setEditingCat(item.category);
    setLimitValue(String(Math.round(item.monthly_limit || 0)));
  };

  const handleSave = async (category) => {
    const num = Number(limitValue);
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
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Hạn mức Chi tiêu ({fundType === 'couple' ? 'Quỹ cặp đôi' : 'Quỹ cá nhân'})
          </h2>
          <p className="text-xs text-slate-500">
            {selectedMonth === 'all'
              ? 'Mặc định ở mức 0 ₫ — nhấn nút sửa để cập nhật hạn mức tháng chính thức'
              : `Theo dõi thực chi tháng ${selectedMonth} so với hạn mức đã đặt`}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {(breakdown || []).map((item) => {
          const isUnset = item.status === 'unset';
          const pct = isUnset ? 0 : Math.min(item.utilization, 100);
          const barColor =
            item.status === 'over'
              ? 'bg-rose-500'
              : item.status === 'warning'
              ? 'bg-amber-500'
              : 'bg-teal-600';
          const badgeColor =
            item.status === 'over'
              ? 'bg-rose-50 text-rose-700'
              : item.status === 'warning'
              ? 'bg-amber-50 text-amber-700'
              : isUnset
              ? 'bg-slate-100 text-slate-500'
              : 'bg-teal-50 text-teal-700';

          return (
            <div key={item.category} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="truncate font-medium text-slate-800">{item.category}</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${badgeColor}`}>
                    {isUnset ? 'Chưa đặt' : `${item.utilization}%`}
                  </span>
                </div>

                {editingCat === item.category ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      step="50000"
                      value={limitValue}
                      onChange={(e) => setLimitValue(e.target.value)}
                      className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-right text-xs focus:border-teal-600 focus:outline-none"
                      placeholder="Hạn mức/tháng"
                    />
                    <button
                      onClick={() => handleSave(item.category)}
                      disabled={saving}
                      className="rounded-lg bg-teal-700 p-1 text-white hover:bg-teal-800"
                      title="Lưu hạn mức"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingCat(null)}
                      className="rounded-lg bg-slate-100 p-1 text-slate-600 hover:bg-slate-200"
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
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                      title="Cập nhật hạn mức tháng"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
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
