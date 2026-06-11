import { useState } from 'react';
import {
  Key, Shield, Copy, Eye, EyeOff, Download, Play, FileText,
  Upload, CheckCircle, Clock, Rocket, AlertTriangle,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { TestCase } from '@/types';

const SC: Record<TestCase['status'], { c: string; d: string; l: string }> = {
  not_run: { c: 'bg-gray-100 text-gray-600 border-gray-200', d: 'bg-gray-400', l: '未执行' },
  pass: { c: 'bg-emerald-50 text-emerald-600 border-emerald-200', d: 'bg-emerald-500', l: '通过' },
  fail: { c: 'bg-rose-50 text-rose-600 border-rose-200', d: 'bg-rose-500', l: '失败' },
};

const downloads = [
  { name: '测试账号说明.pdf', size: '1.2 MB' },
  { name: '密钥文件.key', size: '8 KB' },
  { name: '接口文档V2.3.docx', size: '3.8 MB' },
];

export default function SandboxPage() {
  const { sandboxEnvs, submitSandboxResult } = useAppStore();
  const [tab, setTab] = useState(0);
  const [showSec, setShowSec] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [remark, setRemark] = useState('');
  const [file, setFile] = useState<string | null>(null);
  const env = sandboxEnvs[tab];

  const copy = (t: string, k: string) => {
    navigator.clipboard.writeText(t);
    setCopied(k);
    setTimeout(() => setCopied(null), 2000);
  };

  const daysLeft = env
    ? Math.max(0, Math.ceil((new Date(env.expireTime).getTime() - Date.now()) / 86400000))
    : 0;

  const tcs = env?.testCases || [];
  const passRate = tcs.length
    ? Math.round((tcs.filter((t) => t.status === 'pass').length / tcs.length) * 100)
    : 0;

  const CpBtn = ({ text, keyName }: { text: string; keyName: string }) => (
    <button onClick={() => copy(text, keyName)} className="p-1.5 rounded-md hover:bg-white/20">
      {copied === keyName ? <CheckCircle className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
    </button>
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Rocket className="w-7 h-7 text-blue-600" />测试沙箱环境
        </h1>
        <p className="text-slate-500 mt-1 text-sm">配置沙箱参数并进行接口联调测试</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-200 bg-slate-50/50">
          {sandboxEnvs.map((e, i) => (
            <button key={e.capabilityId} onClick={() => setTab(i)}
              className={cn('px-6 py-4 text-sm font-medium transition-all flex items-center gap-2',
                tab === i ? 'text-blue-600 bg-white border-b-2 border-blue-600 -mb-px'
                         : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50')}>
              <Key className="w-4 h-4" />{e.capabilityName}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 rounded-xl text-white relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 40%, #1e3a8a 100%)' }}>
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
              <div className="relative">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2"><Shield className="w-5 h-5" /><span className="font-semibold">环境参数配置</span></div>
                  <div className="flex items-center gap-1.5 text-sm bg-white/15 px-3 py-1 rounded-full backdrop-blur">
                    <Clock className="w-3.5 h-3.5" /><span>剩余 <span className="font-bold">{daysLeft}</span> 天</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-5">
                  {[{ l: '沙箱地址', v: env?.endpoint, k: 'endpoint', copyable: true },
                    { l: 'AppID', v: env?.appId, k: 'appId', copyable: true, mono: true }].map((f) => (
                    <div key={f.k}>
                      <label className="text-xs text-blue-100 mb-1.5 block">{f.l}</label>
                      <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2 backdrop-blur">
                        <span className={cn('text-sm flex-1 truncate', f.mono && 'font-mono')}>{f.v}</span>
                        {f.copyable && <CpBtn text={f.v || ''} keyName={f.k} />}
                      </div>
                    </div>
                  ))}
                  <div>
                    <label className="text-xs text-blue-100 mb-1.5 block">AppSecret</label>
                    <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2 backdrop-blur">
                      <span className="text-sm flex-1 truncate font-mono">{showSec ? env?.appSecret : '••••••••••••••••'}</span>
                      <button onClick={() => setShowSec(!showSec)} className="p-1.5 rounded-md hover:bg-white/20">
                        {showSec ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <CpBtn text={env?.appSecret || ''} keyName="secret" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs text-blue-100 mb-1.5 block">测试账号</label>
                      <div className="text-sm font-mono">{env?.testAccount}</div></div>
                    <div><label className="text-xs text-blue-100 mb-1.5 block">测试密码</label>
                      <div className="text-sm font-mono">{showSec ? env?.testPassword : '••••••••'}</div></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white">
              <div className="flex items-center gap-2 mb-4">
                <Download className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-slate-800">测试参数下载</span>
              </div>
              <div className="space-y-2.5">
                {downloads.map((f) => (
                  <button key={f.name}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 hover:shadow-sm transition-all group text-left">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors flex-shrink-0">
                        <FileText className="w-4.5 h-4.5 text-blue-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">{f.name}</div>
                        <div className="text-xs text-slate-400">{f.size}</div>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Play className="w-5 h-5 text-blue-600" />联调测试面板</h3>
                <p className="text-xs text-slate-500 mt-0.5">运行测试用例，验证接口调用正确性</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-xs text-slate-500 mb-1">用例通过率</div>
                  <div className="text-2xl font-bold text-slate-800">{passRate}<span className="text-sm font-normal text-slate-400 ml-0.5">%</span></div>
                </div>
                <div className="w-40">
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${passRate}%`, background: 'linear-gradient(90deg, #3b82f6, #10b981)' }} />
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center gap-1.5 shadow-sm">
                  <Play className="w-4 h-4" />运行测试
                </button>
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>{['用例名称', '描述', '预期结果', '实际结果', '状态', '操作'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tcs.map((tc) => (
                    <tr key={tc.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-medium text-slate-700">{tc.name}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs">{tc.description}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs">{tc.expectedResult}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs">{tc.actualResult || <span className="text-slate-400">-</span>}</td>
                      <td className="px-4 py-3"><span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border', SC[tc.status].c)}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', SC[tc.status].d)} />{SC[tc.status].l}
                      </span></td>
                      <td className="px-4 py-3"><button className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />查看日志
                      </button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-slate-200 bg-white">
            <h3 className="font-semibold text-slate-800 mb-5 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />联调结果提交
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">测试报告上传</label>
                <label className="block border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/40 transition-colors">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  {file ? <><div className="text-sm text-slate-700 font-medium">{file}</div>
                    <div className="text-xs text-blue-600 mt-1">点击重新上传</div></>
                    : <><div className="text-sm text-slate-600">点击或拖拽文件到此处上传</div>
                      <div className="text-xs text-slate-400 mt-1">支持 PDF、Word 格式，最大 10MB</div></>}
                  <input type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f.name); }} />
                </label>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">问题说明</label>
                <textarea value={remark} onChange={(e) => setRemark(e.target.value)} rows={6}
                  placeholder="请描述测试中遇到的问题或补充说明..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button onClick={() => env && submitSandboxResult(env.capabilityId, { submissionStatus: 'submitted' })}
                disabled={env?.submissionStatus === 'submitted'}
                className={cn('px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
                  env?.submissionStatus === 'submitted'
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm')}>
                {env?.submissionStatus === 'submitted'
                  ? <><CheckCircle className="w-4 h-4" />已提交联调</>
                  : '提交联调结果'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
