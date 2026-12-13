import React, { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { api, formatVND } from '../api';

export default function BudgetTracker({ breakdown, selectedMonth, onUpdated }) {
  const [editingCat, setEditingCat] = useState(null);
  const [limitValue, setLimitValue] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = (item) => {
    setEditingCat(item.category);
    setLimitValue(String(Math.round(item.monthly_limit)));
  };

  const handleSave = async (category) => {
    const num = Number(limitValue);
    if (Number.isNaN(num) || num < 0) return;
    setSaving(true);
    try {
      await api.updateBudget(category, num);
      setEditingCat(null);
      onUpdated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Theo dõi Ngân sách Theo Danh mục
          </h2>
          <p className="text-xs text-slate-500">
            {selectedMonth === 'all'
              ? 'Định mức quy đổi theo tổng số tháng hiện có (nhấn bút để sửa hạn mức/tháng)'
              : `So sánh thực chi tháng ${selectedMonth} với hạn mức đặt ra`}
          </p>
        </div>
      </div>

      <div className="space-y-3.5">
        {(breakdown || []).map((item) => {
          const pct = Math.min(item.utilization, 100);
          const barColor =
            item.status === 'over'
              ? 'bg-rose-500'
              : item.status === 'warning'
              ? 'bg-amber-500'
              : 'bg-emerald-500';
          const badgeColor =
            item.status === 'over'
              ? 'bg-rose-50 text-rose-700'
              : item.status === 'warning'
              ? 'bg-amber-50 text-amber-700'
              : 'bg-emerald-50 text-emerald-700';

          return (
            <div key={item.category} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-800">{item.category}</span>
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${badgeColor}`}>
                    {item.utilization}%
                  </span>
                </div>

                {editingCat === item.category ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={limitValue}
                      onChange={(e) => setLimitValue(e.target.value)}
                      className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-right text-xs focus:border-indigo-500 focus:outline-none"
                      placeholder="Hạn mức/tháng"
                    />
                    <button
                      onClick={() => handleSave(item.category)}
                      disabled={saving}
                      className="rounded-lg bg-indigo-600 p-1 text-white hover:bg-indigo-700"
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
                      <strong className="text-slate-800">{formatVND(item.amount)}</strong> /{' '}
                      {formatVND(item.budget_limit)}
                    </span>
                    <button
                      onClick={() => startEdit(item)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                      title="Chỉnh sửa hạn mức tháng"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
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
