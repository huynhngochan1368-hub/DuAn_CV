import React, { useState } from 'react';
import { Cpu, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { api, formatVND } from '../api';

export default function MlModelCard({ metrics, anomalies, onRetrained }) {
  const [retraining, setRetraining] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleRetrain = async () => {
    setRetraining(true);
    setStatusMsg('');
    try {
      const res = await api.retrainMl();
      setStatusMsg(`Đã huấn luyện lại! Accuracy 5-fold CV: ${res.metrics.cv_accuracy}%`);
      onRetrained();
    } catch (err) {
      setStatusMsg(`Lỗi: ${err.message}`);
    } finally {
      setRetraining(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* ML Model Info */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-indigo-50 p-2 text-indigo-600">
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Mô hình Phân loại Giao dịch (NLP + ML)
              </h2>
              <p className="text-xs text-slate-500">
                {metrics?.model_name || 'TF-IDF (char_wb 2-5) + Logistic Regression'}
              </p>
            </div>
          </div>

          <button
            onClick={handleRetrain}
            disabled={retraining}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${retraining ? 'animate-spin' : ''}`} />
            {retraining ? 'Đang huấn luyện...' : 'Huấn luyện lại (Retrain)'}
          </button>
        </div>

        {metrics && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">5-Fold CV Accuracy</p>
              <p className="mt-1 text-lg font-bold text-indigo-600">
                {metrics.cv_accuracy}%
              </p>
              <p className="text-[10px] text-slate-400">± {metrics.cv_std}%</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">Mẫu Chi tiêu</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {metrics.expense_samples}
              </p>
              <p className="text-[10px] text-slate-400">
                {metrics.expense_categories?.length || 0} danh mục
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">Mẫu Thu nhập</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {metrics.income_samples}
              </p>
              <p className="text-[10px] text-slate-400">
                {metrics.income_categories?.length || 0} danh mục
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[11px] font-medium text-slate-500">Dữ liệu học từ DB</p>
              <p className="mt-1 text-lg font-bold text-emerald-600">
                +{metrics.user_feedback_samples}
              </p>
              <p className="text-[10px] text-slate-400">giao dịch thực tế</p>
            </div>
          </div>
        )}

        {statusMsg && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {statusMsg}
          </p>
        )}
      </div>

      {/* Anomaly Detection Insights */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
        <div className="flex items-center gap-2.5">
          <span className="rounded-xl bg-amber-50 p-2 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Phát hiện Chi tiêu Bất thường
            </h2>
            <p className="text-xs text-slate-500">
              Thống kê Z-Score (&gt; 2σ so với trung bình từng danh mục)
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {!anomalies || anomalies.length === 0 ? (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs text-emerald-800">
              Tất cả các khoản chi trong kỳ đều nằm trong ngưỡng ổn định.
            </div>
          ) : (
            anomalies.slice(0, 3).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate font-semibold text-slate-900">{tx.description}</p>
                  <p className="text-[11px] text-slate-500">
                    {tx.date} · {tx.category}
                  </p>
                </div>
                <span className="shrink-0 font-bold text-rose-600">
                  {formatVND(tx.amount)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
