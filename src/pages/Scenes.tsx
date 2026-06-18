import { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import { Palette, Edit2, Trash2, Wand2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { formatCurrency } from '../utils/format';

interface SceneForm {
  name: string;
  description: string;
  studioId: number;
  style: string;
  extraFee: number;
}

const emptyForm: SceneForm = {
  name: '',
  description: '',
  studioId: 0,
  style: '',
  extraFee: 0,
};

export default function Scenes() {
  const { scenePlans, studios, fetchScenePlans, fetchStudios, addScenePlan, updateScenePlan, deleteScenePlan } =
    useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<SceneForm>(emptyForm);

  useEffect(() => {
    fetchScenePlans();
    fetchStudios();
  }, [fetchScenePlans, fetchStudios]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...emptyForm, studioId: studios[0]?.id ?? 0 });
    setShowModal(true);
  }

  function openEdit(scene: any) {
    setEditingId(scene.id);
    setForm({
      name: scene.name,
      description: scene.description,
      studioId: scene.studioId,
      style: scene.style,
      extraFee: scene.extraFee,
    });
    setShowModal(true);
  }

  async function handleSubmit() {
    if (editingId) {
      await updateScenePlan(editingId, form);
    } else {
      await addScenePlan(form);
    }
    setShowModal(false);
  }

  function getStudioName(id: number) {
    return studios.find((s) => s.id === id)?.name ?? '-';
  }

  return (
    <div>
      <PageHeader
        title="布景方案"
        subtitle="管理各类布景方案配置"
        icon={<Palette className="w-5 h-5" />}
        actionLabel="新增方案"
        onAction={openCreate}
      />

      <div className="grid grid-cols-4 gap-6">
        {scenePlans.map((scene) => (
          <div
            key={scene.id}
            className="bg-white rounded-2xl shadow-soft border border-amber-100 overflow-hidden group hover:shadow-amber transition-all duration-300"
          >
            <div className="h-40 bg-gradient-to-br from-charcoal-600 to-charcoal-800 relative flex items-center justify-center">
              <Wand2 className="w-12 h-12 text-amber-300/50" />
              <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(scene)}
                  className="w-8 h-8 rounded-lg bg-white/90 flex items-center justify-center text-amber-600 hover:bg-white transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteScenePlan(scene.id)}
                  className="w-8 h-8 rounded-lg bg-white/90 flex items-center justify-center text-red-500 hover:bg-white transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {scene.style && (
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-amber-gradient text-white text-xs font-medium">
                  {scene.style}
                </span>
              )}
            </div>
            <div className="p-5">
              <h3 className="font-display font-semibold text-charcoal-700 mb-1">{scene.name}</h3>
              <p className="text-xs text-charcoal-400 mb-3 line-clamp-2">{scene.description}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-charcoal-400">{getStudioName(scene.studioId)}</span>
                <span className="font-medium text-amber-600">
                  {scene.extraFee > 0 ? `+${formatCurrency(scene.extraFee)}` : '免费'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-charcoal-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[500px] shadow-2xl">
            <h3 className="text-xl font-display font-semibold text-charcoal-700 mb-6">
              {editingId ? '编辑方案' : '新增方案'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">方案名称</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">描述</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-charcoal-600 mb-1.5">适用影棚</label>
                  <select
                    value={form.studioId}
                    onChange={(e) => setForm({ ...form, studioId: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                  >
                    {studios.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal-600 mb-1.5">风格标签</label>
                  <input
                    type="text"
                    value={form.style}
                    onChange={(e) => setForm({ ...form, style: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-amber-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-none transition-all"
                    placeholder="极简、时尚..."
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal-600 mb-1.5">额外费用 (元)</label>
                <input
                  type="number"
                  value={form.extraFee}
                  onChange={(e) => setForm({ ...form, extraFee: Number(e.target.value) })}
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
