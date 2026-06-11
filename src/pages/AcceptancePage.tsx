import { useState, useMemo } from 'react';
import {
  FileCheck, Clock, CheckCircle, XCircle, User, Check, Upload,
  Rocket, Shield, AlertTriangle, FileText, X, Plus,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { AcceptanceApplication, AcceptanceCriterion, FileItem } from '@/types';

const ST: Record<AcceptanceApplication['status'], { l: string; c: string; d: string }> = {
  draft: { l: '草稿', c: 'bg-slate-100 text-slate-600 border-slate-200', d: 'bg-slate-400' },
  submitted: { l: '已提交', c: 'bg-blue-50 text-blue-600 border-blue-200', d: 'bg-blue-500' },
  reviewing: { l: '审核中', c: 'bg-amber-50 text-amber-600 border-amber-200', d: 'bg-amber-500' },
  passed: { l: '已通过', c: 'bg-emerald-50 text-emerald-600 border-emerald-200', d: 'bg-emerald-500' },
  rejected: { l: '已拒绝', c: 'bg-rose-50 text-rose-600 border-rose-200', d: 'bg-rose-500' },
};

const defCriteria: AcceptanceCriterion[] = [
  { id: 'c1', name: '功能完备性', description: '核心场景100%覆盖', standard: '核心场景100%覆盖' },
  { id: 'c2', name: '稳定性', description: '连续7天无异常', standard: '连续7天无异常' },
  { id: 'c3', name: '安全性', description: '通过安全扫描，无高危漏洞', standard: '通过安全扫描，无高危漏洞' },
  { id: 'c4', name: '性能指标', description: 'P95响应时间<500ms，QPS>=100', standard: 'P95响应时间<500ms，QPS>=100' },
  { id: 'c5', name: '文档完备', description: '接入文档完整可读', standard: '接入文档完整可读' },
];

const matTypes = ['上线验收报告', '性能测试报告', '安全评估报告'];
const fmt = (s?: string) => s ? new Date(s).toISOString().slice(0, 10) : '-';

export default function AcceptancePage() {
  const { acceptanceApps, submitAcceptance, capabilities } = useAppStore();
  const [selId, setSelId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);

  const S = useMemo(() => ({
    draft: acceptanceApps.filter((a) => a.status === 'draft').length,
    rv: acceptanceApps.filter((a) => ['submitted', 'reviewing'].includes(a.status)).length,
    pass: acceptanceApps.filter((a) => a.status === 'passed').length,
    rej: acceptanceApps.filter((a) => a.status === 'rejected').length,
  }), [acceptanceApps]);

  const statCards = [
    { l: '待提交', v: S.draft, g: 'from-blue-500 to-blue-600', I: Clock },
    { l: '审核中', v: S.rv, g: 'from-amber-500 to-orange-500', I: AlertTriangle },
    { l: '已通过', v: S.pass, g: 'from-emerald-500 to-teal-600', I: CheckCircle },
    { l: '已拒绝', v: S.rej, g: 'from-rose-500 to-red-600', I: XCircle },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileCheck className="w-7 h-7 text-blue-600" />上线验收管理
          </h1>
          <p className="text-slate-500 mt-1 text-sm">提交能力上线验收申请，审核通过后可接入正式环境</p>
        </div>
        <button onClick={() => { setSelId(null); setDrawer(true); }}
          className="px-5 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm">
          <Plus className="w-4 h-4" />新建验收申请
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ l, v, g, I }) => (
          <div key={l} className={cn('rounded-xl p-5 text-white relative overflow-hidden shadow-sm bg-gradient-to-br', g)}>
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center mb-4">
                <I className="w-5 h-5" />
              </div>
              <div className="text-3xl font-bold mb-1">{v}</div>
              <div className="text-white/80 text-sm">{l}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>{['申请编号', '能力名称', '状态', '申请时间', '审核人', '审核时间', '操作']
                .map((h, i) => <th key={h} className={cn('px-5 py-3.5 font-medium', i === 6 ? 'text-right' : 'text-left')}>{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {acceptanceApps.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 font-mono text-xs text-slate-600">{a.id}</td>
                  <td className="px-5 py-4 font-medium text-slate-800">{a.capabilityName}</td>
                  <td className="px-5 py-4"><span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border', ST[a.status].c)}>
                    <span className={cn('w-1.5 h-1.5 rounded-full', ST[a.status].d)} />{ST[a.status].l}</span></td>
                  <td className="px-5 py-4 text-slate-600">{fmt(a.applyTime)}</td>
                  <td className="px-5 py-4">{a.reviewer
                    ? <span className="flex items-center gap-1.5 text-slate-600"><User className="w-3.5 h-3.5" />{a.reviewer}</span>
                    : <span className="text-slate-400">-</span>}</td>
                  <td className="px-5 py-4 text-slate-600">{fmt(a.reviewTime)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button onClick={() => { setSelId(a.id); setDrawer(true); }}
                        className="text-blue-600 hover:text-blue-700 text-xs font-medium">查看详情</button>
                      {a.status === 'draft' && <button onClick={() => submitAcceptance({ id: a.id })}
                        className="text-emerald-600 hover:text-emerald-700 text-xs font-medium">提交</button>}
                      {['draft', 'submitted'].includes(a.status) && <button
                        className="text-slate-500 hover:text-slate-700 text-xs font-medium">撤回</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {drawer && <Drawer
        app={acceptanceApps.find((a) => a.id === selId) || null}
        caps={capabilities.map((c) => ({ id: c.id, name: c.name }))}
        onClose={() => setDrawer(false)}
        onSubmit={(d) => { submitAcceptance(d); setDrawer(false); }}
      />}
    </div>
  );
}

function Drawer({
  app, caps, onClose, onSubmit,
}: {
  app: AcceptanceApplication | null;
  caps: { id: string; name: string }[];
  onClose: () => void;
  onSubmit: (d: Partial<AcceptanceApplication>) => void;
}) {
  const edit = !!app;
  const [cid, setCid] = useState(app?.capabilityId || '');
  const [cri, setCri] = useState<AcceptanceCriterion[]>(
    app?.criteria?.length ? app.criteria : defCriteria.map((c) => ({ ...c, isPassed: false }))
  );
  const [mats, setMats] = useState<FileItem[]>(app?.materials || []);
  const [lp, setLp] = useState(app?.launchPlan || '');
  const [rp, setRp] = useState(app?.rollbackPlan || '');

  const passN = cri.filter((c) => c.isPassed).length;
  const prog = Math.round((passN / cri.length) * 100);
  const R = 32, C = 2 * Math.PI * R;
  const off = C - (prog / 100) * C;

  const submit = () => {
    const cap = caps.find((c) => c.id === cid);
    onSubmit({ id: app?.id, capabilityId: cid, capabilityName: cap?.name || app?.capabilityName || '', criteria: cri, materials: mats, launchPlan: lp, rollbackPlan: rp });
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-xl bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Rocket className="w-5 h-5 text-blue-600" />{edit ? '验收申请详情' : '新建验收申请'}
          </h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!edit && <div>
            <label className="text-sm font-medium text-slate-700 mb-2 block">选择能力</label>
            <select value={cid} onChange={(e) => setCid(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="">请选择要验收的能力</option>
              {caps.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>}

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-blue-600" />验收标准清单
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">
                  <b className="text-slate-700">{passN}</b>/{cri.length}项
                </span>
                <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
                  <circle cx="36" cy="36" r={R} stroke="#f1f5f9" strokeWidth="6" fill="none" />
                  <circle cx="36" cy="36" r={R} stroke="url(#gp)" strokeWidth="6" fill="none"
                    strokeLinecap="round" strokeDasharray={C} strokeDashoffset={off}
                    style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
                  <defs><linearGradient id="gp" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#10b981" />
                  </linearGradient></defs>
                </svg>
                <div className="-ml-16 text-lg font-bold text-slate-800">{prog}%</div>
              </div>
            </div>
            <div className="space-y-2">
              {cri.map((c) => (
                <label key={c.id} className={cn(
                  'flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-all',
                  c.isPassed ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/30'
                )}>
                  <div onClick={() => setCri((p) => p.map((x) => x.id === c.id ? { ...x, isPassed: !x.isPassed } : x))}
                    className={cn('w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all',
                      c.isPassed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 hover:border-blue-400')}>
                    {c.isPassed && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-800">{c.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{c.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-2 block flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />验收材料上传
            </label>
            <div className="space-y-2.5">
              {matTypes.map((t, i) => (
                <label key={t} className="block border-2 border-dashed border-slate-300 rounded-lg p-3 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <Upload className="w-5 h-5 text-slate-400 flex-shrink-0" />
                    <div><div className="text-sm text-slate-700">{t}</div>
                      <div className="text-xs text-slate-400">点击上传 PDF/Word 格式</div></div>
                  </div>
                  <input type="file" className="hidden" onChange={(e) => {
                    const f = e.target.files?.[0]; if (!f) return;
                    setMats((p) => [...p, { id: `f_${Date.now()}_${i}`, name: `${t}_${f.name}`, url: '', size: f.size, type: f.type }]);
                  }} />
                </label>
              ))}
              {mats.map((m) => (
                <div key={m.id} className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span className="text-sm text-slate-700 truncate">{m.name}</span>
                  </div>
                  <button onClick={() => setMats((p) => p.filter((x) => x.id !== m.id))}
                    className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-rose-500 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {[{ l: '上线计划', v: lp, s: setLp, p: '请填写发布时间窗口、灰度策略等上线计划...' },
            { l: '回滚方案', v: rp, s: setRp, p: '请填写降级开关、数据回滚等回滚方案...' }].map((f) => (
            <div key={f.l}>
              <label className="text-sm font-medium text-slate-700 mb-2 block">{f.l}</label>
              <textarea value={f.v} onChange={(e) => f.s(e.target.value)} rows={4} placeholder={f.p}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50/50">
          <button onClick={onClose}
            className="px-5 py-2 text-sm rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors">取消</button>
          <button onClick={submit}
            className="px-5 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4" />提交验收
          </button>
        </div>
      </div>
    </div>
  );
}
