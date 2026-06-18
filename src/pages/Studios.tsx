import { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import { Building2, Edit2, Trash2, Square, Maximize2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatCurrency } from '../utils/format';

interface StudioForm {
  name: string;
  description: string;
  area: number;
  facilities: string;
  basePrice: number;
}

const emptyForm: StudioForm = {
  name: '',
  description: '',
  area: 0,
  facilities: '',
  basePrice: 0,
};

export default function Studios() {
  const { studios, fetchStudios, addStudio, updateStudio, deleteStudio } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<StudioForm>(emptyForm);

  useEffect(() => {
    fetchStudios();
  }, [fetchStudios]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEdit(studio: any) {
    setEditingId(studio.id);
    setForm({
      name: studio.name,
      description: studio.description,
      area: studio.area,
      facilities: studio.facilities.join(', '),
      basePrice: studio.basePrice,
    });
    setShowModal(true);
  }

  async function handleSubmit() {
    const data = {
      ...form,
      facilities: form.facilities.split(',').map((f) => f.trim()).filter(Boolean),
    };
    if (editingId) {
      await updateStudio(editingId, data);
    } else {
      await addStudio(data);
    }
    setShowModal(false);
  }

  return (
    <div>
      <PageHeader
        title="影棚管理"
        subtitle="管理所有影棚资源"
        icon={<Building2 className="w-5 h-5" />}
        actionLabel="新增影棚"
        onAction={openCreate}
      />

      <div className="grid grid-cols-3 gap-6">
        {studios.map((studio) => (
          <div
            key={studio.id}
            className="bg-white rounded-2xl p-6 shadow-soft border border-amber-100 hover:shadow-amber transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 rounded-xl bg-amber-gradient flex items-center justify-center text-white shadow-soft">
                <Square className="w-7 h-7" />
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(studio)}
                  className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 hover:bg-amber-100 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteStudio(studio.id)}
                  className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-500 hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="text-lg font-display font-semibold text-charcoal-700 mb-2">{studio.name}</h3>
            <p className="text-sm text-charcoal-400 mb-4 line-clamp-2">{studio.description}</p>

            <div className="flex items-center gap-4 text-sm mb-4">
              <div className="flex items-center gap-1 text-charcoal-500">
                <Maximize2 className="w-4 h-4" />
                <span>{studio.area}㎡</span>
              </div>
              <div className="flex items-center gap-1 text-amber-600 font-medium">
                {formatCurrency(studio.basePrice)}
                <span className="text-charcoal-400 font-normal">/小时起</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {studio.facilities.slice(0, 5).map((f) => (
                <span
                  key={f}
                  className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium"
                >
                  {f}
                </span>
              ))}
              {studio.facilities.length > 5 && (
                <span className="px-2.5 py-1 rounded-full bg-charcoal-100 text-charcoal-500 text-xs">
                  +{studio.facilities.length - 5}
                </span>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-amber-100">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  studio.status === 'active'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-charcoal-100 text-charcoal-500'
                }`}
              >
                {studio.status === 'active' ? '营业中' : '已停用'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-charcoal-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[500px] shadow-2xl">
            <h3 className="text-xl font-display font-semibold text-charcoal-700 mb-6">
              {editingId ? '编辑影棚' : '新增影棚'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">影棚名称</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  placeholder="输入影棚名称"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">描述</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all resize-none"
                  placeholder="影棚描述"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-charcoal-600 mb-1.5">面积 (㎡)</label>
                  <input
                    type="number"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal-600 mb-1.5">基础价格 (元/小时)</label>
                  <input
                    type="number"
                    value={form.basePrice}
                    onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">设施（逗号分隔）</label>
                <input
                  type="text"
                  value={form.facilities}
                  onChange={(e) => setForm({ ...form, facilities: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  placeholder="无影墙, 闪光灯, 化妆间"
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
