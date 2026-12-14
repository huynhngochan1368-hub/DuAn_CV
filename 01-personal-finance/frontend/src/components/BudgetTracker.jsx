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
  const [errorMsg, setErrorMsg] = useState('');

  const startEdit = (item) => {
    setErrorMsg('');
    setEditingCat(item.category);
    const val = Math.round(item.monthly_limit || 0);
    setLimitValue(val > 0 ? formatAmountInput(val) : '');
  };

  const handleSave = async (category) => {
    setErrorMsg('');
    const num = parseAmountInput(limitValue);
    if (!limitValue.trim()) {
      setErrorMsg('Vui lòng nhập số tiền mục tiêu trước khi bấm lưu.');
      return;
    }
    if (Number.isNaN(num) || num < 0) return;
    setSaving(true);
    try {
      await api.updateBudget(fundType, category, num);
      setEditingCat(null);
      onUpdated();
    } catch (err) {
      setErrorMsg(err.message || 'Không thể lưu hạn mức.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Chi tiêu &amp; Mục tiêu Theo Danh mục ({PERIOD_LABEL[period] || 'tháng'})
          </h2>
          <p className="text-xs text-slate-500">
            Bấm <strong>Chưa đặt</strong> hoặc icon bút, nhập số tiền mục tiêu rồi bấm dấu ✓ để lưu
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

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
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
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
                      onChange={(e) => {
                        setErrorMsg('');
                        setLimitValue(formatAmountInput(e.target.value));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSave(item.category);
                        if (e.key === 'Escape') {
                          setEditingCat(null);
                          setErrorMsg('');
                        }
                      }}
                      className="w-32 rounded-lg border border-rose-300 px-2.5 py-1 text-right text-xs font-semibold focus:border-rose-500 focus:outline-none"
                      placeholder="Nhập số tiền..."
                    />
                    <button
                      type="button"
                      onClick={() => handleSave(item.category)}
                      disabled={saving}
                      className="rounded-lg bg-rose-600 p-1.5 text-white hover:bg-rose-700 disabled:opacity-50"
                      title="Lưu mục tiêu"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(null);
                        setErrorMsg('');
                      }}
                      className="rounded-lg bg-rose-50 p-1.5 text-slate-600 hover:bg-rose-100"
                      title="Hủy"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-slate-500">
                    <span>
                      Đã chi:{' '}
                      <strong className="text-slate-800">{formatVND(item.amount)}</strong>
                      {' · Mục tiêu: '}
                      <strong className={isUnset ? 'text-slate-400' : 'text-rose-600'}>
                        {isUnset ? '0 ₫' : formatVND(item.budget_limit)}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Đặt / sửa mục tiêu"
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
