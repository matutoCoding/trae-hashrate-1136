import { useEffect } from 'react';
import { useAppStore } from '../store';
import { ListChecks, Link2, Calendar, Clock, User, XCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatDateTime, formatHours } from '../utils/format';

export default function Bookings() {
  const { bookings, studios, scenePlans, fetchBookings, fetchStudios, fetchScenePlans, cancelBooking } = useAppStore();

  useEffect(() => {
    fetchBookings();
    fetchStudios();
    fetchScenePlans();
  }, [fetchBookings, fetchStudios, fetchScenePlans]);

  function getStudioName(id: number) {
    return studios.find((s) => s.id === id)?.name ?? '-';
  }

  function getSceneName(id: number | null) {
    if (!id) return '-';
    return scenePlans.find((s) => s.id === id)?.name ?? '-';
  }

  const visibleBookings = bookings.filter((b) => b.status !== 'merged_into_booking');

  async function handleCancel(id: number) {
    if (!confirm('确定取消该预约？合并时段将被拆分。')) return;
    try {
      await cancelBooking(id);
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div>
      <PageHeader title="预约订单" subtitle="查看和管理所有预约记录" icon={<ListChecks className="w-5 h-5" />} />

      <div className="bg-white rounded-2xl shadow-soft border border-amber-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-amber-50">
            <tr>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">摄影师</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">影棚</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">时段</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">时长</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">布景方案</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">状态</th>
              <th className="text-right px-6 py-4 text-sm font-medium text-charcoal-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {visibleBookings.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center text-charcoal-400">
                  暂无预约记录
                </td>
              </tr>
            )}
            {visibleBookings.map((booking) => (
              <tr key={booking.id} className="hover:bg-amber-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-amber-gradient flex items-center justify-center text-white text-sm font-medium">
                      {booking.photographerName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-charcoal-700 text-sm">{booking.photographerName}</p>
                      <p className="text-xs text-charcoal-400">{booking.photographerPhone}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-charcoal-600">{getStudioName(booking.studioId)}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5 text-sm text-charcoal-600">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    {formatDateTime(booking.startTime)}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-charcoal-400 mt-1">
                    <Clock className="w-3 h-3" />
                    至 {formatDateTime(booking.endTime)}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-charcoal-600">{formatHours(booking.totalHours)}</td>
                <td className="px-6 py-4 text-sm text-charcoal-600">{getSceneName(booking.scenePlanId)}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium w-fit ${
                        booking.status === 'booked'
                          ? 'bg-green-50 text-green-700'
                          : booking.status === 'cancelled'
                          ? 'bg-charcoal-100 text-charcoal-500'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {booking.status === 'booked'
                        ? '已预约'
                        : booking.status === 'cancelled'
                        ? '已取消'
                        : booking.status === 'completed'
                        ? '已完成'
                        : booking.status}
                    </span>
                    {booking.isMerged && booking.status === 'booked' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-medium w-fit">
                        <Link2 className="w-3 h-3" />
                        合并时段
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  {booking.status === 'booked' && (
                    <button
                      onClick={() => handleCancel(booking.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      退订
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
