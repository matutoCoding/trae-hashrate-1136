import { useEffect } from 'react';
import { useAppStore } from '../store';
import { CalendarCheck2, Banknote, TrendingUp, FileText, AlertCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatCurrency, formatDateTime } from '../utils/format';

const stats = [
  {
    label: '今日预约',
    key: 'todayBookings',
    icon: CalendarCheck2,
    color: 'from-amber-400 to-amber-600',
    suffix: '单',
  },
  {
    label: '今日营收',
    key: 'todayRevenue',
    icon: Banknote,
    color: 'from-amber-500 to-amber-700',
    prefix: '¥',
    isCurrency: true,
  },
  {
    label: '影棚使用率',
    key: 'studioUtilization',
    icon: TrendingUp,
    color: 'from-charcoal-500 to-charcoal-700',
    suffix: '%',
  },
  {
    label: '累计账单',
    key: 'totalBills',
    icon: FileText,
    color: 'from-amber-600 to-charcoal-600',
    suffix: '笔',
  },
];

export default function Dashboard() {
  const { stats: data, bills, bookings, fetchAll } = useAppStore();

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const recentBills = bills.slice(0, 5);
  const upcomingBookings = bookings
    .filter((b) => b.status === 'booked')
    .slice(0, 5);

  const nearTierBills = bills.filter((b) => b.nearNextTier && b.status !== 'cancelled').slice(0, 3);

  return (
    <div>
      <PageHeader title="数据总览" subtitle="查看影棚运营核心数据" icon={<CalendarCheck2 className="w-5 h-5" />} />

      <div className="grid grid-cols-4 gap-6 mb-8">
        {stats.map((item) => {
          const Icon = item.icon;
          const value = (data as any)[item.key];
          const displayValue = item.isCurrency ? formatCurrency(value as number).replace('¥', '') : value;
          return (
            <div
              key={item.key}
              className="bg-white rounded-2xl p-6 shadow-soft border border-amber-100 hover:shadow-amber transition-shadow duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-soft`}
                >
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <p className="text-charcoal-400 text-sm mb-1">{item.label}</p>
              <p className="text-3xl font-display font-semibold text-charcoal-700">
                {item.prefix}
                {displayValue}
                <span className="text-lg text-charcoal-400 font-sans ml-1">{item.suffix}</span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-soft border border-amber-100">
          <h3 className="text-lg font-display font-semibold text-charcoal-700 mb-4">即将到来的预约</h3>
          {upcomingBookings.length === 0 ? (
            <p className="text-charcoal-400 text-sm text-center py-8">暂无预约</p>
          ) : (
            <div className="space-y-3">
              {upcomingBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-amber-50 border border-amber-100"
                >
                  <div>
                    <p className="font-medium text-charcoal-700">{booking.photographerName}</p>
                    <p className="text-sm text-charcoal-400">{formatDateTime(booking.startTime)} - {formatDateTime(booking.endTime)}</p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        booking.isMerged
                          ? 'bg-amber-200 text-amber-700'
                          : 'bg-charcoal-100 text-charcoal-600'
                      }`}
                    >
                      {booking.isMerged ? '已合并' : '标准'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-soft border border-amber-100">
          <h3 className="text-lg font-display font-semibold text-charcoal-700 mb-4">最近账单</h3>
          {recentBills.length === 0 ? (
            <p className="text-charcoal-400 text-sm text-center py-8">暂无账单</p>
          ) : (
            <div className="space-y-3">
              {recentBills.map((bill) => (
                <div
                  key={bill.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-amber-50 border border-amber-100"
                >
                  <div>
                    <p className="font-medium text-charcoal-700">{bill.bookingNumber}</p>
                    <p className="text-sm text-charcoal-400">{bill.photographerName} · {bill.studioName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display font-semibold text-amber-600">{formatCurrency(bill.totalAmount)}</p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-1 ${
                        bill.status === 'paid'
                          ? 'bg-green-100 text-green-700'
                          : bill.status === 'cancelled'
                          ? 'bg-charcoal-100 text-charcoal-500'
                          : 'bg-amber-200 text-amber-700'
                      }`}
                    >
                      {bill.status === 'paid' ? '已支付' : bill.status === 'cancelled' ? '已取消' : '待支付'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {nearTierBills.length > 0 && (
        <div className="mt-6 bg-gradient-to-r from-amber-50 to-amber-100 rounded-2xl p-6 border border-amber-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-gradient flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-amber-700 mb-2">档位临界提示</h3>
              <p className="text-sm text-amber-600 mb-3">
                以下订单接近下一个计费档位，建议延长使用可享受更低单价
              </p>
              <div className="grid grid-cols-3 gap-4">
                {nearTierBills.map((bill) => (
                  <div key={bill.id} className="bg-white rounded-lg p-3">
                    <p className="text-sm font-medium text-charcoal-700">{bill.bookingNumber}</p>
                    {bill.nextTierInfo && (
                      <p className="text-xs text-amber-600 mt-1">
                        再使用 {bill.nextTierInfo.neededHours.toFixed(1)} 小时升级到「{bill.nextTierInfo.name}」，预计节省 {formatCurrency(bill.nextTierInfo.savings)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
