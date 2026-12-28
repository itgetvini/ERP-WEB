import React, { useMemo } from 'react';
import { Coins, CheckCircle2, Sparkles, Clock } from 'lucide-react';
import { formatVinicoin, summarizeMyTasksVinicoin } from '../../utils/vinicoin';

export const MyTasksVinicoinSummary = ({ tasks = [], currentUserId }) => {
  const summary = useMemo(
    () => summarizeMyTasksVinicoin(tasks, currentUserId),
    [tasks, currentUserId]
  );

  return (
    <div className="rounded-[1.75rem] border border-orange-200/80 bg-gradient-to-br from-orange-50 via-amber-50/70 to-white p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F38820] text-white shadow-md shadow-orange-200">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-widest text-[#F38820]">
                Quỹ thưởng Vinicoin của bạn trong dự án
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-gray-900">
                {formatVinicoin(summary.totalPotential)} VC
              </span>
              <span className="text-xs font-semibold text-gray-500">
                khi hoàn thành & nghiệm thu full ({summary.eligibleCount} việc)
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-emerald-100 bg-white/90 px-4 py-3">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã nhận
            </div>
            <p className="mt-1 text-lg font-black text-emerald-700">
              {formatVinicoin(summary.earned)} VC
            </p>
            <p className="text-[11px] text-gray-500">{summary.acceptedCount} việc đã nghiệm thu</p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-white/90 px-4 py-3">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-600">
              <Clock className="h-3.5 w-3.5" />
              Còn lại dự kiến
            </div>
            <p className="mt-1 text-lg font-black text-amber-700">
              {formatVinicoin(summary.remaining)} VC
            </p>
            <p className="text-[11px] text-gray-500">
              {Math.max(0, summary.eligibleCount - summary.acceptedCount)} việc chưa nghiệm thu
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-orange-100 bg-white/90 px-4 py-3">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#F38820]">
              <Sparkles className="h-3.5 w-3.5" />
              Tiến độ nhận
            </div>
            <p className="mt-1 text-lg font-black text-gray-900">{summary.progressPercent}%</p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-orange-100">
              <div
                className="h-full rounded-full bg-[#F38820] transition-all duration-300"
                style={{ width: `${summary.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
