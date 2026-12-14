import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { formatVND } from '../api';

const COLORS = [
  '#e11d48',
  '#f43f5e',
  '#ec4899',
  '#fb7185',
  '#be123c',
  '#f472b6',
  '#fda4af',
];

export default function CategoryPieChart({ data }) {
  const nonZero = (data || []).filter((item) => item.amount > 0);

  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-5">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Cơ cấu Chi tiêu Theo Hạng mục
        </h2>
        <p className="text-xs text-slate-500">
          Tỷ trọng chi tiêu phân bổ theo từng nhóm
        </p>
      </div>

      {nonZero.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-xs text-slate-400">
          Chưa có dữ liệu chi tiêu trong kỳ này.
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
          <div className="h-52 w-full sm:col-span-5">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZero}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={72}
                  paddingAngle={2.5}
                >
                  {nonZero.map((entry, idx) => (
                    <Cell key={entry.category} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatVND(value)}
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#fecdd3',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 sm:col-span-7">
            {nonZero.map((item, idx) => (
              <div key={item.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span className="truncate font-medium text-slate-700">
                    {item.category}
                  </span>
                </div>
                <div className="text-right shrink-0 pl-2">
                  <span className="font-semibold text-slate-900">{item.percentage}%</span>
                  <span className="ml-1.5 text-slate-400">
                    ({Math.round(item.amount / 1000).toLocaleString('vi-VN')}k)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
