import React from 'react';
import { Trash2, Search, Sparkles, AlertTriangle } from 'lucide-react';
import { formatVND } from '../api';

export default function TransactionTable({
  transactions,
  categories,
  filters,
  onFilterChange,
  onDelete,
}) {
  const allCategories = [
    ...(categories.expense || []),
    ...(categories.income || []),
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Lịch sử Giao dịch ({transactions.length})
          </h2>
          <p className="text-xs text-slate-500">
            Tìm kiếm, lọc theo loại/danh mục và xem độ tin cậy phân loại của AI
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
              placeholder="Tìm mô tả..."
              className="w-44 rounded-xl border border-slate-200 py-1.5 pl-8 pr-3 text-xs focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={filters.type}
            onChange={(e) => onFilterChange({ ...filters, type: e.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">Tất cả loại</option>
            <option value="expense">Chi tiêu</option>
            <option value="income">Thu nhập</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">Tất cả danh mục</option>
            {allCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2.5 pr-3 font-medium">Ngày</th>
              <th className="py-2.5 pr-3 font-medium">Mô tả</th>
              <th className="py-2.5 pr-3 font-medium">Danh mục</th>
              <th className="py-2.5 pr-3 font-medium">Phương thức</th>
              <th className="py-2.5 pr-3 text-right font-medium">Số tiền</th>
              <th className="py-2.5 text-right font-medium">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  Không có giao dịch nào phù hợp với bộ lọc.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/80">
                  <td className="whitespace-nowrap py-3 pr-3 text-slate-500">
                    {tx.date}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-800">{tx.description}</span>
                      {tx.is_anomaly && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                          title="Khoản chi cao hơn 2 độ lệch chuẩn so với trung bình danh mục"
                        >
                          <AlertTriangle className="h-3 w-3" />
                          Bất thường
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                        {tx.category}
                      </span>
                      {tx.ml_confidence !== null && tx.ml_confidence !== undefined && (
                        <span
                          className="inline-flex items-center gap-0.5 rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600"
                          title="Độ tin cậy của mô hình ML"
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          {Math.round(tx.ml_confidence * 100)}%
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap py-3 pr-3 text-slate-500">
                    {tx.payment_method}
                  </td>
                  <td
                    className={`whitespace-nowrap py-3 pr-3 text-right font-semibold ${
                      tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatVND(tx.amount)}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => onDelete(tx.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      title="Xóa giao dịch"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
