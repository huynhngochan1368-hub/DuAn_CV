import React from 'react';
import { Trash2, Search, AlertTriangle } from 'lucide-react';
import { formatVND } from '../api';

export default function TransactionTable({
  transactions,
  categories,
  fundType,
  filters,
  onFilterChange,
  onDelete,
}) {
  const allCategories = [
    ...(categories.expense || []),
    ...(categories.income || []),
  ];
  const isCouple = fundType === 'couple';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Lịch sử Giao dịch ({transactions.length})
          </h2>
          <p className="text-xs text-slate-500">
            Tìm kiếm và lọc theo loại giao dịch hoặc hạng mục
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
              placeholder="Tìm nội dung..."
              className="w-44 rounded-xl border border-slate-200 py-1.5 pl-8 pr-3 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>

          <select
            value={filters.type}
            onChange={(e) => onFilterChange({ ...filters, type: e.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          >
            <option value="all">Tất cả loại</option>
            <option value="expense">Chi tiêu</option>
            <option value="income">{isCouple ? 'Đóng góp' : 'Thu nhập'}</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          >
            <option value="all">Tất cả hạng mục</option>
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
              <th className="py-2.5 pr-3 font-medium">Nội dung</th>
              <th className="py-2.5 pr-3 font-medium">Hạng mục</th>
              {isCouple && <th className="py-2.5 pr-3 font-medium">Người thực hiện</th>}
              <th className="py-2.5 pr-3 font-medium">Thanh toán</th>
              <th className="py-2.5 pr-3 text-right font-medium">Số tiền</th>
              <th className="py-2.5 text-right font-medium">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={isCouple ? 7 : 6} className="py-8 text-center text-slate-400">
                  Chưa có giao dịch nào trong quỹ này.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/80">
                  <td className="whitespace-nowrap py-2.5 pr-3 text-slate-500">
                    {tx.date}
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-800">{tx.description}</span>
                      {tx.is_anomaly && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                          title="Khoản chi cao hơn đáng kể so với mức trung bình cùng hạng mục"
                        >
                          <AlertTriangle className="h-3 w-3" />
                          Chi cao
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {tx.category}
                    </span>
                  </td>
                  {isCouple && (
                    <td className="whitespace-nowrap py-2.5 pr-3">
                      <span className="rounded-lg bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                        {tx.contributor}
                      </span>
                    </td>
                  )}
                  <td className="whitespace-nowrap py-2.5 pr-3 text-slate-500">
                    {tx.payment_method}
                  </td>
                  <td
                    className={`whitespace-nowrap py-2.5 pr-3 text-right font-semibold ${
                      tx.type === 'income' ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatVND(tx.amount)}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => onDelete(tx.id)}
                      className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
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
