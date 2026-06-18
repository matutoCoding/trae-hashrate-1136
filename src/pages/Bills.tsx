import { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import { Receipt, ChevronDown, ChevronUp, CreditCard, AlertCircle, CheckCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatCurrency, formatDateTime, formatHours } from '../utils/format';

export default function Bills() {
  const { bills, fetchBills, payBill } = useAppStore();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  return (
    <div>
      <PageHeader title="账单管理" subtitle="查看所有账单和费用明细" icon={<Receipt className="w-5 h-5" />} />

      <div className="space-y-4">
        {bills.length === 0 && (
          <div className="bg-white rounded-2xl shadow-soft border border-amber-100 p-16 text-center text-charcoal-400">
            暂无账单记录
          </div>
        )}
        {bills.map((bill) => (
          <div
            key={bill.id}
            className="bg-white rounded-2xl shadow-soft border border-amber-100 overflow-hidden"
          >
            <div
              className="p-6 cursor-pointer hover:bg-amber-50/50 transition-colors"
              onClick={() => setExpandedId(expandedId === bill.id ? null : bill.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      bill.status === 'paid'
                        ? 'bg-green-100 text-green-600'
                        : bill.status === 'cancelled'
                        ? 'bg-charcoal-100 text-charcoal-500'
                        : 'bg-amber-100 text-amber-600'
                    }`}
                  >
                    {bill.status === 'paid' ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : bill.status === 'cancelled' ? (
                      <Receipt className="w-6 h-6" />
                    ) : (
                      <Receipt className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <p className="font-display font-semibold text-lg text-charcoal-700">{bill.bookingNumber}</p>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          bill.status === 'paid'
                            ? 'bg-green-100 text-green-700'
                            : bill.status === 'cancelled'
                            ? 'bg-charcoal-100 text-charcoal-500'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {bill.status === 'paid' ? '已支付' : bill.status === 'cancelled' ? '已取消' : '待支付'}
                      </span>
                    </div>
                    <p className="text-sm text-charcoal-500 mt-0.5">
                      {bill.photographerName} · {bill.studioName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {bill.nearNextTier && bill.status !== 'cancelled' && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      <div>
                        <p className="text-xs font-medium text-amber-700">临近下一档位</p>
                        {bill.nextTierInfo && (
                          <p className="text-[10px] text-amber-600">
                            再用 {bill.nextTierInfo.neededHours.toFixed(1)}h 进入「{bill.nextTierInfo.name}」
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="text-right">
                    <p className="font-display text-2xl font-semibold text-amber-600">
                      {formatCurrency(bill.totalAmount)}
                    </p>
                    <p className="text-xs text-charcoal-400 mt-0.5">{formatDateTime(bill.createdAt)}</p>
                  </div>
                  {expandedId === bill.id ? (
                    <ChevronUp className="w-5 h-5 text-charcoal-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-charcoal-400" />
                  )}
                </div>
              </div>
            </div>

            {expandedId === bill.id && (
              <div className="px-6 pb-6 border-t border-amber-100 pt-5">
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-sm font-medium text-charcoal-600 mb-3">基本信息</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-charcoal-400">开始时间</span>
                        <span className="text-charcoal-700">{formatDateTime(bill.startTime)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-charcoal-400">结束时间</span>
                        <span className="text-charcoal-700">{formatDateTime(bill.endTime)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-charcoal-400">使用时长</span>
                        <span className="text-charcoal-700">{formatHours(bill.totalHours)}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-charcoal-600 mb-3">费用明细</h4>
                    <div className="space-y-2 text-sm mb-3">
                      {bill.tierBreakdown.map((t, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span className="text-charcoal-400">
                            {t.tierName}（{t.hours.toFixed(1)}h × {formatCurrency(t.pricePerHour)}）
                          </span>
                          <span className="text-charcoal-700">{formatCurrency(t.subtotal)}</span>
                        </div>
                      ))}
                      {bill.scenePlanFee > 0 && (
                        <div className="flex justify-between">
                          <span className="text-charcoal-400">布景方案费</span>
                          <span className="text-charcoal-700">{formatCurrency(bill.scenePlanFee)}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-dashed border-amber-200">
                      <span className="font-medium text-charcoal-700">应付总额</span>
                      <span className="font-display text-xl font-semibold text-amber-600">
                        {formatCurrency(bill.totalAmount)}
                      </span>
                    </div>
                    {bill.status === 'unpaid' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          payBill(bill.id);
                        }}
                        className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-gradient text-white font-medium hover:shadow-amber transition-shadow"
                      >
                        <CreditCard className="w-4 h-4" />
                        确认收款
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
