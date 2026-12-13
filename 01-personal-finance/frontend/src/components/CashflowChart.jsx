import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatVND } from '../api';

function formatShortM(v) {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}tr`;
  if (Math.abs(v) >= 1_000) return `${Math.round(v / 1_000)}k`;
  return v;
}

export default function CashflowChart({ data }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Xu hướng Dòng tiền Theo Tháng
          </h2>
          <p className="text-xs text-slate-500">
            So sánh Thu nhập, Chi tiêu và Tiết kiệm ròng qua các tháng
          </p>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tickFormatter={formatShortM} tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip
              formatter={(value, name) => [formatVND(value), name]}
              contentStyle={{
                borderRadius: '12px',
                borderColor: '#e2e8f0',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar
              dataKey="income"
              name="Thu nhập"
              fill="#10b981"
              radius={[6, 6, 0, 0]}
              barSize={26}
            />
            <Bar
              dataKey="expense"
              name="Chi tiêu"
              fill="#f43f5e"
              radius={[6, 6, 0, 0]}
              barSize={26}
            />
            <Line
              type="monotone"
              dataKey="savings"
              name="Tiết kiệm ròng"
              stroke="#4f46e5"
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
