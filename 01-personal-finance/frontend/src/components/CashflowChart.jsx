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

const PERIOD_TITLES = {
  day: 'Dòng tiền 7 Ngày gần đây',
  week: 'Dòng tiền Theo Tuần',
  month: 'Dòng tiền Theo Tháng',
  year: 'Dòng tiền Theo Năm',
};

export default function CashflowChart({ data, fundType, period = 'month' }) {
  const isCouple = fundType === 'couple';

  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-5">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-slate-900">
          {PERIOD_TITLES[period] || 'Dòng tiền Theo Tháng'}
        </h2>
        <p className="text-xs text-slate-500">
          {isCouple
            ? 'Tổng đóng góp, chi tiêu chung và số dư tích lũy'
            : 'So sánh thu nhập, chi tiêu và số dư tích lũy'}
        </p>
      </div>

      {!data || data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-xs text-slate-400">
          Chưa có giao dịch để hiển thị biểu đồ.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffe4e6" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis domain={[0, 'auto']} tickFormatter={formatShortM} tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip
                formatter={(value, name) => [formatVND(value), name]}
                contentStyle={{
                  borderRadius: '12px',
                  borderColor: '#fecdd3',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="income"
                name={isCouple ? 'Đóng góp' : 'Thu nhập'}
                fill="#f472b6"
                radius={[5, 5, 0, 0]}
                barSize={24}
              />
              <Bar
                dataKey="expense"
                name="Chi tiêu"
                fill="#e11d48"
                radius={[5, 5, 0, 0]}
                barSize={24}
              />
              <Line
                type="monotone"
                dataKey="savings"
                name="Số dư ròng"
                stroke="#881337"
                strokeWidth={2}
                dot={{ r: 3.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
