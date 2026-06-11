import React, { useState, useMemo } from 'react';
import {
  Clock,
  User,
  AlertCircle,
  Upload,
  X,
  CheckCircle,
  FileText,
  Building2,
  Calendar,
  Download,
  Eye,
  Send,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { ReviewRecord } from '@/types';

const STAGE_LABELS: Record<string, string> = {
  material: '材料审核',
  qualification: '资质审核',
  contract: '合同签署',
};

const STATUS_CONFIG = {
  approved: { label: '已通过', color: 'green', text: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-500' },
  reviewing: { label: '审核中', color: 'blue', text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-500' },
  rejected: { label: '已拒绝', color: 'red', text: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', dot: 'bg-red-500' },
  submitted: { label: '审核中', color: 'blue', text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-500' },
  draft: { label: '待提交', color: 'slate', text: 'text-slate-700', bg: 'bg-slate-50', border: 'border-slate-200', dot: 'bg-slate-500' },
} as const;

const RECORD_STATUS_CONFIG = {
  pass: { label: '已通过', text: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200' },
  pending: { label: '审核中', text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
  reject: { label: '已拒绝', text: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200' },
  supplement: { label: '待补充', text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
} as const;

const MATERIAL_LIST = [
  { name: '营业执照', format: 'PDF', size: '2.0 MB', time: '2026-06-05 14:32', status: 'pass' as const },
  { name: '法人身份证扫描件', format: 'JPG', size: '1.2 MB', time: '2026-06-06 11:20', status: 'supplement' as const },
  { name: '银行流水证明', format: 'XLSX', size: '856 KB', time: '2026-06-06 11:21', status: 'pass' as const },
  { name: '公司章程', format: 'PDF', size: '3.5 MB', time: '2026-06-06 11:22', status: 'pass' as const },
  { name: '办公场地证明', format: 'PDF', size: '-', time: '-', status: 'pending' as const },
];

const ReviewPage: React.FC = () => {
  const { application, reviewRecords } = useAppStore();
  const [showSupplementModal, setShowSupplementModal] = useState(false);
  const [supplementFileName, setSupplementFileName] = useState('');
  const [supplementFile, setSupplementFile] = useState<File | null>(null);

  const statusInfo = application
    ? STATUS_CONFIG[application.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.reviewing
    : STATUS_CONFIG.draft;

  const sortedRecords = useMemo(() => {
    return [...reviewRecords].sort(
      (a, b) => new Date(b.operateTime).getTime() - new Date(a.operateTime).getTime()
    );
  }, [reviewRecords]);

  const currentStage = useMemo(() => {
    if (!application) return STAGE_LABELS.material;
    const latest = sortedRecords[0];
    return latest ? STAGE_LABELS[latest.stage] : STAGE_LABELS.material;
  }, [sortedRecords, application]);

  const estimatedDate = useMemo(() => {
    if (!application?.submitTime) return '-';
    const submitDate = new Date(application.submitTime);
    submitDate.setDate(submitDate.getDate() + 7);
    return submitDate.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  }, [application]);

  const formatTime = (time: string) => {
    const d = new Date(time);
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatFileSize = (size: string) => size;

  const handleSupplementSubmit = () => {
    setShowSupplementModal(false);
    setSupplementFileName('');
    setSupplementFile(null);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSupplementFile(file);
      setSupplementFileName(file.name);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/40 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">资质审核进度</h1>
          <p className="text-slate-500 text-sm">实时查看入驻申请的审核状态与处理进度</p>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden">
              <div className={`px-6 py-5 ${statusInfo.bg} border-b ${statusInfo.border}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${statusInfo.bg} border-2 ${statusInfo.border} flex items-center justify-center`}>
                    <Building2 className={`w-6 h-6 ${statusInfo.text}`} />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-0.5">企业名称</div>
                    <div className="font-semibold text-slate-800 text-sm leading-tight">
                      {application?.companyName || '深圳智联科技有限公司'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">当前状态</div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.bg} ${statusInfo.text} border ${statusInfo.border}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot} animate-pulse`} />
                      {statusInfo.label}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500 mb-1">申请编号</div>
                    <div className="font-mono text-xs text-slate-700">{application?.id || 'app_001'}</div>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-slate-700">审核阶段</span>
                  </div>
                  <div className="text-lg font-bold text-blue-700">{currentStage}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-slate-700">预计完成时间</span>
                  </div>
                  <div className="text-lg font-bold text-slate-800">{estimatedDate}</div>
                  <div className="text-xs text-slate-500 mt-1">提交后约 3-7 个工作日完成</div>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <div className="space-y-3">
                    {(['material', 'qualification', 'contract'] as const).map((stage, idx) => {
                      const stageRecords = sortedRecords.filter((r) => r.stage === stage);
                      const isDone = stageRecords.some((r) => r.status === 'pass');
                      const isActive = !isDone && (idx === 0 || sortedRecords.filter((r) => ['material', 'qualification', 'contract'].indexOf(r.stage) < idx).some((r) => r.status === 'pass'));
                      return (
                        <div key={stage} className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                              isDone
                                ? 'bg-green-500 text-white'
                                : isActive
                                ? 'bg-blue-600 text-white ring-4 ring-blue-100 animate-pulse'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {isDone ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                          </div>
                          <div className="flex-1">
                            <div className={`text-sm font-medium ${isDone || isActive ? 'text-slate-800' : 'text-slate-400'}`}>
                              {STAGE_LABELS[stage]}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 space-y-6">
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-blue-700" />
                  <h2 className="text-lg font-semibold text-slate-800">材料清单</h2>
                </div>
                <button
                  onClick={() => setShowSupplementModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 transition-colors shadow-md shadow-blue-700/20"
                >
                  <Upload className="w-4 h-4" />
                  补充材料
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100">
                      <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">材料名称</th>
                      <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">格式</th>
                      <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">大小</th>
                      <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">上传时间</th>
                      <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">状态</th>
                      <th className="text-right px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {MATERIAL_LIST.map((mat, idx) => {
                      const cfg = RECORD_STATUS_CONFIG[mat.status];
                      return (
                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                                <FileText className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="font-medium text-slate-800 text-sm">{mat.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-600">{mat.format}</td>
                          <td className="px-4 py-4 text-sm text-slate-600">{formatFileSize(mat.size)}</td>
                          <td className="px-4 py-4 text-sm text-slate-500">{mat.time}</td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
                              {mat.status === 'supplement' && <AlertCircle className="w-3 h-3" />}
                              {mat.status === 'pass' && <CheckCircle className="w-3 h-3" />}
                              {cfg.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {mat.status !== 'pending' && (
                                <>
                                  <button className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="预览">
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="下载">
                                    <Download className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                              {mat.status === 'supplement' && (
                                <button
                                  onClick={() => setShowSupplementModal(true)}
                                  className="px-3 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 border border-amber-200 transition-colors"
                                >
                                  补充
                                </button>
                              )}
                              {mat.status === 'pending' && (
                                <button
                                  onClick={() => setShowSupplementModal(true)}
                                  className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 border border-blue-200 transition-colors"
                                >
                                  上传
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-blue-700" />
                  <h2 className="text-lg font-semibold text-slate-800">审核轨迹</h2>
                </div>
              </div>
              <div className="p-6 max-h-[640px] overflow-y-auto">
                <div className="relative">
                  <div className="absolute left-[14px] top-2 bottom-2 w-0.5 bg-slate-200" />
                  <div className="space-y-6">
                    {sortedRecords.map((record: ReviewRecord, idx: number) => {
                      const cfg = RECORD_STATUS_CONFIG[record.status];
                      const isFirst = idx === 0;
                      return (
                        <div key={record.id} className="relative pl-10">
                          <div
                            className={`absolute left-0 top-0.5 w-7 h-7 rounded-full border-4 border-white flex items-center justify-center z-10 ${
                              record.status === 'pass'
                                ? 'bg-green-500 shadow-lg shadow-green-500/30'
                                : record.status === 'supplement'
                                ? 'bg-amber-500 shadow-lg shadow-amber-500/30'
                                : record.status === 'reject'
                                ? 'bg-red-500 shadow-lg shadow-red-500/30'
                                : 'bg-blue-500 shadow-lg shadow-blue-500/30'
                            } ${isFirst ? 'ring-4 ring-blue-100 animate-pulse' : ''}`}
                          >
                            {record.status === 'pass' ? (
                              <CheckCircle className="w-3.5 h-3.5 text-white" />
                            ) : record.status === 'supplement' ? (
                              <AlertCircle className="w-3.5 h-3.5 text-white" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-white" />
                            )}
                          </div>
                          <div
                            className={`rounded-xl p-4 border ${cfg.border} ${cfg.bg} ${
                              isFirst ? 'ring-2 ring-blue-100' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
                                {cfg.label}
                              </span>
                              <span className="text-xs text-slate-500">{STAGE_LABELS[record.stage]}</span>
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed mb-3">{record.remark}</p>
                            {record.supplementItems && record.supplementItems.length > 0 && (
                              <div className="mb-3 p-3 bg-white/70 rounded-lg border border-amber-100">
                                <div className="text-xs font-semibold text-amber-700 mb-1.5">需补充材料：</div>
                                <ul className="space-y-0.5">
                                  {record.supplementItems.map((item, i) => (
                                    <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                                      <span className="text-amber-500 mt-0.5">•</span>
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            <div className="flex items-center gap-3 text-xs text-slate-500 pt-2 border-t border-slate-100/60">
                              <div className="flex items-center gap-1">
                                <User className="w-3.5 h-3.5" />
                                {record.operator}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {formatTime(record.operateTime)}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSupplementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setShowSupplementModal(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Upload className="w-5 h-5 text-blue-700" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">补充审核材料</h3>
                  <p className="text-xs text-slate-500">上传缺失的材料以加快审核进度</p>
                </div>
              </div>
              <button
                onClick={() => setShowSupplementModal(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  材料名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={supplementFileName}
                  onChange={(e) => setSupplementFileName(e.target.value)}
                  placeholder="请输入材料名称，如：法人身份证正反面扫描件"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700 placeholder-slate-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  文件上传 <span className="text-red-500">*</span>
                </label>
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all">
                  {supplementFile ? (
                    <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                      <FileText className="w-10 h-10 text-blue-600" />
                      <div>
                        <p className="font-medium text-slate-700">{supplementFile.name}</p>
                        <p className="text-sm text-slate-500">
                          {supplementFile.size < 1024 * 1024
                            ? (supplementFile.size / 1024).toFixed(1) + ' KB'
                            : (supplementFile.size / (1024 * 1024)).toFixed(1) + ' MB'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setSupplementFile(null);
                        }}
                        className="ml-4 p-1 rounded-full hover:bg-slate-200 transition-colors"
                      >
                        <X className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 text-slate-400 mb-3" />
                      <p className="text-slate-600 font-medium">点击或拖拽上传文件</p>
                      <p className="text-sm text-slate-400 mt-1">支持 PDF、JPG、PNG、XLSX 格式，不超过20MB</p>
                    </>
                  )}
                  <input type="file" className="hidden" onChange={handleFilePick} accept=".pdf,.jpg,.jpeg,.png,.xlsx" />
                </label>
              </div>
              <div className="p-4 bg-blue-50/60 border border-blue-100 rounded-xl">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4.5 h-4.5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-blue-800 space-y-1">
                    <p className="font-semibold">上传须知</p>
                    <p>• 请确保扫描件清晰可辨，文字完整无遮挡</p>
                    <p>• 证件类材料需上传正反两面，合并为一个文件</p>
                    <p>• 加盖公章的文件请确印章清晰完整</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
              <button
                onClick={() => setShowSupplementModal(false)}
                className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSupplementSubmit}
                disabled={!supplementFileName || !supplementFile}
                className={`px-6 py-2.5 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${
                  supplementFileName && supplementFile
                    ? 'bg-blue-700 text-white hover:bg-blue-800 shadow-md shadow-blue-700/20'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
                提交补充
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewPage;
