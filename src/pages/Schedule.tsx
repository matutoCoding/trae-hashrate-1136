import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from '../store';
import { Calendar, ChevronLeft, ChevronRight, Plus, Link2, Clock, User, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatDate, formatTime, formatCurrency, formatHours } from '../utils/format';
import { api } from '../utils/api';
import type { PriceCalculationResult } from '../../shared/types';

export default function Schedule() {
  const { studios, bookings, scenePlans, fetchBookings, fetchStudios, fetchScenePlans, createBooking } = useAppStore();
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + 1);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ studioId: number; date: Date; hour: number } | null>(null);
  const [bookingForm, setBookingForm] = useState({
    photographerName: '',
    photographerPhone: '',
    duration: 2,
    scenePlanId: '' as '' | number,
  });
  const [pricePreview, setPricePreview] = useState<PriceCalculationResult | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchStudios();
    fetchBookings();
    fetchScenePlans();
  }, [fetchStudios, fetchBookings, fetchScenePlans]);

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [weekStart]);

  const bookingsByDay = useMemo(() => {
    const map: Record<string, Record<number, typeof bookings>> = {};
    bookings
      .filter((b) => b.status === 'booked')
      .forEach((b) => {
        const key = formatDate(b.startTime);
        if (!map[key]) map[key] = {};
        if (!map[key][b.studioId]) map[key][b.studioId] = [];
        map[key][b.studioId].push(b);
      });
    return map;
  }, [bookings]);

  async function openBooking(studioId: number, date: Date, hour: number) {
    setSelectedSlot({ studioId, date, hour });
    setBookingForm({ photographerName: '', photographerPhone: '', duration: 2, scenePlanId: '' });
    setPricePreview(null);
    setShowModal(true);
  }

  useEffect(() => {
    if (!showModal || !selectedSlot) return;
    const calc = async () => {
      try {
        const scenePlanId = bookingForm.scenePlanId === '' ? null : Number(bookingForm.scenePlanId);
        const result = await api.pricing.calculate({
          totalHours: bookingForm.duration,
          scenePlanId,
        });
        setPricePreview(result);
      } catch {
        setPricePreview(null);
      }
    };
    calc();
  }, [bookingForm.duration, bookingForm.scenePlanId, showModal, selectedSlot]);

  async function handleBook() {
    if (!selectedSlot || !bookingForm.photographerName || !bookingForm.photographerPhone) return;

    const start = new Date(selectedSlot.date);
    start.setHours(selectedSlot.hour, 0, 0, 0);
    const end = new Date(start);
    end.setHours(end.getHours() + bookingForm.duration);

    try {
      const result = await createBooking({
        studioId: selectedSlot.studioId,
        photographerName: bookingForm.photographerName,
        photographerPhone: bookingForm.photographerPhone,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        scenePlanId: bookingForm.scenePlanId === '' ? null : Number(bookingForm.scenePlanId),
      });
      setShowModal(false);
      setSuccessMsg(result.merged ? '预约成功，已与相邻时段合并！' : '预约成功！');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  }

  const activeStudios = studios.filter((s) => s.status === 'active');
  const selectedStudio = selectedSlot ? studios.find((s) => s.id === selectedSlot.studioId) : null;

  return (
    <div>
      <PageHeader title="排期日历" subtitle="查看和管理影棚预约排期" icon={<Calendar className="w-5 h-5" />} />

      {successMsg && (
        <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 font-medium flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          {successMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-soft border border-amber-100 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-amber-100">
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                const d = new Date(weekStart);
                d.setDate(d.getDate() - 7);
                setWeekStart(d);
              }}
              className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 hover:bg-amber-100 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h3 className="font-display font-semibold text-lg text-charcoal-700">
              {formatDate(days[0])} ~ {formatDate(days[6])}
            </h3>
            <button
              onClick={() => {
                const d = new Date(weekStart);
                d.setDate(d.getDate() + 7);
                setWeekStart(d);
              }}
              className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 hover:bg-amber-100 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-4 text-sm text-charcoal-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-amber-400"></span>
              <span>已预约</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-amber-600"></span>
              <span>合并时段</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="bg-amber-50/50">
                <th className="sticky left-0 bg-amber-50/50 z-10 px-4 py-3 text-left text-xs font-medium text-charcoal-500 w-32 border-r border-amber-100">
                  影棚 / 时间
                </th>
                {days.map((d) => (
                  <th key={d.toISOString()} className="px-2 py-3 text-center text-xs font-medium text-charcoal-500 min-w-[120px]">
                    {['一', '二', '三', '四', '五', '六', '日'][d.getDay() === 0 ? 6 : d.getDay() - 1]} ·{' '}
                    {d.getMonth() + 1}/{d.getDate()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-50">
              {activeStudios.map((studio) => (
                <tr key={studio.id} className="align-top">
                  <td className="sticky left-0 bg-white z-10 px-4 py-3 border-r border-amber-100">
                    <p className="font-medium text-charcoal-700 text-sm">{studio.name}</p>
                    <p className="text-xs text-charcoal-400 mt-0.5">{studio.area}㎡</p>
                  </td>
                  {days.map((d) => {
                    const dayKey = formatDate(d);
                    const dayBookings = bookingsByDay[dayKey]?.[studio.id] || [];
                    const isPast = d < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
                    return (
                      <td key={dayKey} className="px-1 py-2">
                        <div className="space-y-1 min-h-[120px]">
                          {dayBookings.map((b) => (
                            <div
                              key={b.id}
                              className={`p-2 rounded-lg text-xs ${
                                b.isMerged ? 'bg-amber-gradient text-white' : 'bg-amber-100 text-amber-800'
                              }`}
                              style={{
                                marginTop: `${((new Date(b.startTime).getHours() - 8) / 14) * 100}%`,
                              }}
                            >
                              <div className="flex items-center gap-1 font-medium">
                                {b.isMerged && <Link2 className="w-3 h-3" />}
                                {b.photographerName}
                              </div>
                              <div className={`text-[10px] mt-0.5 ${b.isMerged ? 'text-amber-50' : 'text-amber-600'}`}>
                                {formatTime(b.startTime)}-{formatTime(b.endTime)} ({formatHours(b.totalHours)})
                              </div>
                            </div>
                          ))}
                          {!isPast && (
                            <button
                              onClick={() => openBooking(studio.id, d, 10)}
                              className="w-full py-1.5 rounded-lg border border-dashed border-amber-200 text-amber-500 hover:bg-amber-50 hover:border-amber-400 transition-colors flex items-center justify-center gap-1"
                            >
                              <Plus className="w-3 h-3" />
                              <span className="text-xs">预约</span>
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && selectedSlot && (
        <div className="fixed inset-0 bg-charcoal-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[520px] shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-thin">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-display font-semibold text-charcoal-700">新增预约</h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-charcoal-100 flex items-center justify-center text-charcoal-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-100">
              <p className="text-sm font-medium text-charcoal-700">{selectedStudio?.name}</p>
              <p className="text-xs text-charcoal-400 mt-1">
                {formatDate(selectedSlot.date)} · {selectedSlot.hour}:00 起
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-amber-500" />
                  摄影师姓名
                </label>
                <input
                  type="text"
                  value={bookingForm.photographerName}
                  onChange={(e) => setBookingForm({ ...bookingForm, photographerName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  placeholder="请输入姓名"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">联系电话</label>
                <input
                  type="tel"
                  value={bookingForm.photographerPhone}
                  onChange={(e) => setBookingForm({ ...bookingForm, photographerPhone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  placeholder="请输入手机号"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  使用时长
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 6, 8].map((h) => (
                    <button
                      key={h}
                      onClick={() => setBookingForm({ ...bookingForm, duration: h })}
                      className={`py-2 rounded-lg text-sm font-medium transition-all ${
                        bookingForm.duration === h
                          ? 'bg-amber-gradient text-white shadow-soft'
                          : 'bg-amber-50 text-charcoal-600 hover:bg-amber-100'
                      }`}
                    >
                      {h}h
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">布景方案（可选）</label>
                <select
                  value={bookingForm.scenePlanId}
                  onChange={(e) =>
                    setBookingForm({
                      ...bookingForm,
                      scenePlanId: e.target.value === '' ? '' : Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                >
                  <option value="">不使用布景方案</option>
                  {scenePlans
                    .filter((s) => s.studioId === selectedSlot.studioId || !s.studioId)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.extraFee > 0 ? `(+¥${s.extraFee})` : '(免费)'}
                      </option>
                    ))}
                </select>
              </div>

              {pricePreview && (
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50">
                  <p className="text-xs text-charcoal-500 mb-3">预估费用</p>
                  <div className="space-y-2 mb-3">
                    {pricePreview.tierBreakdown.map((t, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-charcoal-500">
                          {t.tierName}（{t.hours.toFixed(1)}h × {formatCurrency(t.pricePerHour)}）
                        </span>
                        <span className="text-charcoal-700 font-medium">{formatCurrency(t.subtotal)}</span>
                      </div>
                    ))}
                    {pricePreview.scenePlanFee > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-charcoal-500">布景方案</span>
                        <span className="text-charcoal-700 font-medium">{formatCurrency(pricePreview.scenePlanFee)}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-dashed border-amber-200">
                    <span className="font-medium text-charcoal-700">合计</span>
                    <span className="font-display text-2xl font-semibold text-amber-600">
                      {formatCurrency(pricePreview.totalAmount)}
                    </span>
                  </div>
                  {pricePreview.nearNextTier && pricePreview.nextTierInfo && (
                    <div className="mt-3 p-2 rounded-lg bg-amber-100/70 text-xs text-amber-700">
                      💡 再使用 {pricePreview.nextTierInfo.neededHours.toFixed(1)} 小时升级到「{pricePreview.nextTierInfo.name}」，可节省约 {formatCurrency(pricePreview.nextTierInfo.savings)}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-charcoal-200 text-charcoal-600 font-medium hover:bg-charcoal-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleBook}
                disabled={!bookingForm.photographerName || !bookingForm.photographerPhone}
                className="flex-1 px-4 py-2.5 rounded-lg bg-amber-gradient text-white font-medium hover:shadow-amber transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                确认预约
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
