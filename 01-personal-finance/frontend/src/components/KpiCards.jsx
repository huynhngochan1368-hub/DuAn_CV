import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { formatVND } from '../api';

export default function KpiCards({ summary }) {
  if (!summary) return null;

  const cards = [
    {
      label: 'Tổng Thu Nhập',
      value: formatVND(summary.total_income),
      sub: `${summary.transaction_count} giao dịch trong kỳ`,
      icon: TrendingUp,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Tổng Chi Tiêu',
      value: formatVND(summary.total_expense),
      sub:
        summary.mom_expense_change !== null && summary.mom_expense_change !== undefined
          ? `${summary.mom_expense_change > 0 ? '+' : ''}${summary.mom_expense_change}% so với tháng trước`
          : `Lớn nhất: ${summary.top_category}`,
      trend: summary.mom_expense_change,
      icon: TrendingDown,
      color: 'text-rose-600 bg-rose-50 border-rose-100',
    },
    {
      label: 'Số Dư Ròng & Tiết Kiệm',
      value: formatVND(summary.net_balance),
      sub: `Tỷ lệ tiết kiệm: ${summary.savings_rate}%`,
      icon: Wallet,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    },
    {
      label: 'Chi TB / Ngày & Bất Thường',
      value: formatVND(summary.avg_daily_expense),
      sub:
        summary.anomaly_count > 0
          ? `Phát hiện ${summary.anomaly_count} khoản chi bất thường (z > 2)`
          : 'Không có khoản chi bất thường',
      icon: AlertTriangle,
      color:
        summary.anomaly_count > 0
          ? 'text-amber-600 bg-amber-50 border-amber-100'
          : 'text-slate-600 bg-slate-100 border-slate-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-sm"
          >
            <div className="flex items-start justify-between">
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <span className={`rounded-xl border p-2 ${card.color}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {card.value}
            </p>
            <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
              {card.trend !== null && card.trend !== undefined && (
                <span
                  className={`inline-flex items-center font-semibold ${
                    card.trend > 0 ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {card.trend > 0 ? (
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  )}
                </span>
              )}
              <span>{card.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
