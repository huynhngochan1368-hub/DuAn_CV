import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { formatVND } from '../api';

export default function KpiCards({ summary, fundType }) {
  if (!summary) return null;

  const isCouple = fundType === 'couple';

  const cards = [
    {
      label: isCouple ? 'Tổng Đóng Góp Quỹ' : 'Tổng Thu Nhập',
      value: formatVND(summary.total_income),
      sub: `${summary.transaction_count} giao dịch trong kỳ`,
      icon: TrendingUp,
      color: 'text-pink-600 bg-pink-50',
    },
    {
      label: isCouple ? 'Tổng Chi Quỹ Chung' : 'Tổng Chi Tiêu',
      value: formatVND(summary.total_expense),
      sub:
        summary.mom_expense_change !== null && summary.mom_expense_change !== undefined
          ? `${summary.mom_expense_change > 0 ? '+' : ''}${summary.mom_expense_change}% so với tháng trước`
          : `Chi nhiều nhất: ${summary.top_category}`,
      trend: summary.mom_expense_change,
      icon: TrendingDown,
      color: 'text-red-600 bg-red-50',
    },
    {
      label: isCouple ? 'Số Dư Quỹ Hiện Tại' : 'Số Dư & Tiết Kiệm',
      value: formatVND(Math.max(summary.net_balance || 0, 0)),
      sub:
        summary.total_income <= 0 && summary.total_expense > 0
          ? isCouple
            ? 'Chưa đóng góp tiền vào quỹ'
            : 'Chưa ghi nhận thu nhập trong kỳ'
          : summary.deficit > 0
          ? `Chi vượt quỹ: ${formatVND(summary.deficit)}`
          : `Tỷ lệ tích lũy: ${summary.savings_rate}%`,
      icon: Wallet,
      color: 'text-rose-600 bg-rose-50',
    },
    {
      label: 'Chi Trung Bình / Ngày',
      value: formatVND(summary.avg_daily_expense),
      sub:
        summary.anomaly_count > 0
          ? `Có ${summary.anomaly_count} khoản chi cao bất thường`
          : 'Mức chi tiêu ổn định',
      icon: CalendarDays,
      color:
        summary.anomaly_count > 0
          ? 'text-red-600 bg-red-50'
          : 'text-rose-500 bg-rose-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-rose-100 bg-white p-4 transition hover:border-rose-200"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <span className={`rounded-lg p-1.5 ${card.color}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
              {card.value}
            </p>
            <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500">
              {card.trend !== null && card.trend !== undefined && (
                <span
                  className={`inline-flex items-center font-semibold ${
                    card.trend > 0 ? 'text-red-600' : 'text-pink-600'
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
