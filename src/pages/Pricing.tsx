import { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import { Tags, Edit2, Trash2, ArrowRight, TrendingDown, Sparkles } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatCurrency } from '../utils/format';

interface TierForm {
  name: string;
  minHours: number;
  maxHours: number | '';
  pricePerHour: number;
}

const emptyForm: TierForm = {
  name: '',
  minHours: 0,
  maxHours: '',
  pricePerHour: 0,
};

export default function Pricing() {
  const { tiers, fetchTiers, addTier, updateTier, deleteTier } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<TierForm>(emptyForm);

  const [demoHours, setDemoHours] = useState(5);

  useEffect(() => {
    fetchTiers();
  }, [fetchTiers]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEdit(tier: any) {
    setEditingId(tier.id);
    setForm({
      name: tier.name,
      minHours: tier.minHours,
      maxHours: tier.maxHours ?? '',
      pricePerHour: tier.pricePerHour,
    });
    setShowModal(true);
  }

  async function handleSubmit() {
    const data = {
      ...form,
      maxHours: form.maxHours === '' ? null : Number(form.maxHours),
    };
    if (editingId) {
      await updateTier(editingId, data);
    } else {
      await addTier(data);
    }
    setShowModal(false);
  }

  function calculateDemo() {
    let remaining = demoHours;
    const breakdown: { name: string; hours: number; price: number; subtotal: number }[] = [];
    let total = 0;

    for (let i = 0; i < tiers.length; i++) {
      const tier = tiers[i];
      const nextTier = tiers[i + 1];
      const start = tier.minHours;
      const end = tier.maxHours ?? Infinity;

      if (demoHours <= start) break;

      const inTier = Math.min(remaining, demoHours > end ? end - start : demoHours - start);
      if (inTier > 0) {
        const subtotal = inTier * tier.pricePerHour;
        breakdown.push({ name: tier.name, hours: inTier, price: tier.pricePerHour, subtotal });
        total += subtotal;
        remaining -= inTier;
      }
      if (!nextTier) break;
    }
    return { breakdown, total };
  }

  const demo = calculateDemo();

  return (
    <div>
      <PageHeader
        title="计费档位"
        subtitle="配置阶梯计费规则，用得越久单价越低"
        icon={<Tags className="w-5 h-5" />}
        actionLabel="新增档位"
        onAction={openCreate}
      />

      <div className="bg-white rounded-2xl p-8 shadow-soft border border-amber-100 mb-8">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-display font-semibold text-charcoal-700">阶梯计算预览</h3>
          <div className="flex items-center gap-3">
            <span className="text-sm text-charcoal-500">使用时长：</span>
            <input
              type="range"
              min={0.5}
              max={12}
              step={0.5}
              value={demoHours}
              onChange={(e) => setDemoHours(Number(e.target.value))}
              className="w-48 accent-amber-500"
            />
            <span className="font-display font-semibold text-amber-600">{demoHours}小时</span>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-6">
          {tiers.map((tier, idx) => (
            <div key={tier.id} className="flex items-center">
              <div className="bg-amber-50 rounded-xl p-4 flex-1 min-w-[140px]">
                <p className="text-xs text-charcoal-400 mb-1">{tier.name}</p>
                <p className="font-display font-semibold text-charcoal-700 text-lg">
                  {formatCurrency(tier.pricePerHour)}
                  <span className="text-xs text-charcoal-400 font-sans font-normal">/小时</span>
                </p>
                <p className="text-xs text-charcoal-400 mt-1">
                  {tier.minHours}h ~ {tier.maxHours ? `${tier.maxHours}h` : '∞'}
                </p>
              </div>
              {idx < tiers.length - 1 && (
                <ArrowRight className="w-4 h-4 text-amber-400 mx-2 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-amber-100 pt-6">
          <h4 className="text-sm font-medium text-charcoal-500 mb-3">费用明细</h4>
          <div className="space-y-2 mb-4">
            {demo.breakdown.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-charcoal-500">
                  {item.name}（{item.hours.toFixed(1)}h × {formatCurrency(item.price)}）
                </span>
                <span className="text-charcoal-700 font-medium">{formatCurrency(item.subtotal)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-dashed border-amber-200">
            <span className="font-medium text-charcoal-700">合计</span>
            <span className="font-display text-2xl font-semibold text-amber-600">{formatCurrency(demo.total)}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-amber-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-amber-50">
            <tr>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">档位名称</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">适用时长</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">单价</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-charcoal-600">优惠力度</th>
              <th className="text-right px-6 py-4 text-sm font-medium text-charcoal-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {tiers.map((tier, idx) => {
              const basePrice = tiers[0]?.pricePerHour ?? 0;
              const discount = basePrice > 0 ? ((basePrice - tier.pricePerHour) / basePrice * 100).toFixed(0) : '0';
              return (
                <tr key={tier.id} className="hover:bg-amber-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span className="font-medium text-charcoal-700">{tier.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-charcoal-600">
                    {tier.minHours} 小时 ~ {tier.maxHours ? `${tier.maxHours} 小时` : '不限'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-display font-semibold text-amber-600">{formatCurrency(tier.pricePerHour)}/h</span>
                  </td>
                  <td className="px-6 py-4">
                    {Number(discount) > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-50 text-green-600 text-sm font-medium">
                        <TrendingDown className="w-3 h-3" />
                        省 {discount}%
                      </span>
                    ) : (
                      <span className="text-charcoal-400 text-sm">基准价</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => openEdit(tier)}
                        className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 hover:bg-amber-100 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteTier(tier.id)}
                        className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-500 hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-charcoal-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[450px] shadow-2xl">
            <h3 className="text-xl font-display font-semibold text-charcoal-700 mb-6">
              {editingId ? '编辑档位' : '新增档位'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">档位名称</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  placeholder="体验档、标准档..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-charcoal-600 mb-1.5">起始时长 (小时)</label>
                  <input
                    type="number"
                    value={form.minHours}
                    onChange={(e) => setForm({ ...form, minHours: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal-600 mb-1.5">结束时长 (小时，留空为不限)</label>
                  <input
                    type="number"
                    value={form.maxHours}
                    onChange={(e) => setForm({ ...form, maxHours: e.target.value === '' ? '' : Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                    placeholder="∞"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">单价 (元/小时)</label>
                <input
                  type="number"
                  value={form.pricePerHour}
                  onChange={(e) => setForm({ ...form, pricePerHour: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-charcoal-200 text-charcoal-600 font-medium hover:bg-charcoal-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 px-4 py-2.5 rounded-lg bg-amber-gradient text-white font-medium hover:shadow-amber transition-shadow"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
