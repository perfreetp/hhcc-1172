import React, { useState } from 'react';
import {
  Building2,
  FileText,
  Phone,
  Link,
  CheckCircle,
  ChevronRight,
  Upload,
  Plus,
  X,
  Send,
  Shield,
  Users,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { Contact, FileItem } from '@/types';

const EVENT_OPTIONS = [
  { value: 'user_login', label: '账号变更' },
  { value: 'audit_completed', label: '内容审核完成' },
  { value: 'message_received', label: '推送回执' },
  { value: 'data_sync', label: '数据同步' },
];

const STEPS = [
  { title: '企业信息', icon: Building2 },
  { title: '联系人信息', icon: Users },
  { title: '回调配置', icon: Link },
  { title: '确认提交', icon: CheckCircle },
];

const ApplyPage: React.FC = () => {
  const { setApplication, submitApplication } = useAppStore();
  const [stepIndex, setStepIndex] = useState(0);
  const [companyName, setCompanyName] = useState('');
  const [creditCode, setCreditCode] = useState('');
  const [registeredAddress, setRegisteredAddress] = useState('');
  const [businessScope, setBusinessScope] = useState('');
  const [businessLicense, setBusinessLicense] = useState<FileItem | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([
    { id: '1', name: '', phone: '', email: '', position: '', department: '' },
  ]);
  const [callbackUrl, setCallbackUrl] = useState('');
  const [encryptKey, setEncryptKey] = useState('');
  const [ipWhitelist, setIpWhitelist] = useState<string[]>([]);
  const [ipInput, setIpInput] = useState('');
  const [subscribedEvents, setSubscribedEvents] = useState<string[]>([]);
  const [agreeProtocol1, setAgreeProtocol1] = useState(false);
  const [agreeProtocol2, setAgreeProtocol2] = useState(false);

  const handleAddContact = () => {
    setContacts([
      ...contacts,
      { id: Date.now().toString(), name: '', phone: '', email: '', position: '', department: '' },
    ]);
  };

  const handleRemoveContact = (id: string) => {
    if (contacts.length > 1) {
      setContacts(contacts.filter((c) => c.id !== id));
    }
  };

  const handleContactChange = (id: string, field: keyof Contact, value: string) => {
    setContacts(contacts.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const handleAddIp = () => {
    if (ipInput.trim() && !ipWhitelist.includes(ipInput.trim())) {
      setIpWhitelist([...ipWhitelist, ipInput.trim()]);
      setIpInput('');
    }
  };

  const handleRemoveIp = (ip: string) => {
    setIpWhitelist(ipWhitelist.filter((i) => i !== ip));
  };

  const handleEventToggle = (value: string) => {
    if (subscribedEvents.includes(value)) {
      setSubscribedEvents(subscribedEvents.filter((e) => e !== value));
    } else {
      setSubscribedEvents([...subscribedEvents, value]);
    }
  };

  const generateKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 48; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setEncryptKey(result);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBusinessLicense({
        id: Date.now().toString(),
        name: file.name,
        url: URL.createObjectURL(file),
        size: file.size,
        type: file.type,
      });
    }
  };

  const handleNext = () => {
    if (stepIndex < 3) setStepIndex(stepIndex + 1);
  };

  const handlePrev = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  const handleSubmit = () => {
    setApplication({
      id: `app_${Date.now()}`,
      companyName,
      creditCode,
      registeredAddress,
      businessScope,
      businessLicense: businessLicense!,
      contacts,
      callbackUrl,
      encryptKey,
      ipWhitelist,
      subscribedEvents,
      status: 'draft',
    });
    submitApplication();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/40 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">企业入驻申请</h1>
          <p className="text-slate-500">填写以下信息完成平台合作入驻申请</p>
        </div>

        <div className="mb-10">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-6 left-0 right-0 h-0.5 bg-slate-200 mx-16" />
            <div
              className="absolute top-6 left-16 h-0.5 bg-blue-700 transition-all duration-500"
              style={{ width: `calc(${(stepIndex / 3) * 100}% - ${(stepIndex / 3) * 128}px)` }}
            />
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx <= stepIndex;
              const isCurrent = idx === stepIndex;
              return (
                <div key={idx} className="relative z-10 flex flex-col items-center w-32">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isActive
                        ? 'bg-blue-700 text-white shadow-lg shadow-blue-700/30'
                        : 'bg-white text-slate-400 border-2 border-slate-200'
                    } ${isCurrent ? 'ring-4 ring-blue-100 scale-110' : ''}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`mt-3 text-sm font-medium ${
                      isActive ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8 mb-6">
          {stepIndex === 0 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <Building2 className="w-5 h-5 text-blue-700" />
                <h2 className="text-lg font-semibold text-slate-800">企业基本信息</h2>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    企业名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="请输入企业全称"
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700 placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    统一社会信用代码 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={creditCode}
                    onChange={(e) => setCreditCode(e.target.value)}
                    placeholder="18位统一社会信用代码"
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700 placeholder-slate-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  注册地址 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={registeredAddress}
                  onChange={(e) => setRegisteredAddress(e.target.value)}
                  placeholder="请输入企业注册详细地址"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700 placeholder-slate-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  经营范围 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={businessScope}
                  onChange={(e) => setBusinessScope(e.target.value)}
                  rows={3}
                  placeholder="请输入营业执照上的经营范围"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700 placeholder-slate-400 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  营业执照 <span className="text-red-500">*</span>
                </label>
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all">
                  {businessLicense ? (
                    <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                      <FileText className="w-10 h-10 text-blue-600" />
                      <div>
                        <p className="font-medium text-slate-700">{businessLicense.name}</p>
                        <p className="text-sm text-slate-500">
                          {formatFileSize(businessLicense.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setBusinessLicense(null);
                        }}
                        className="ml-4 p-1 rounded-full hover:bg-slate-200 transition-colors"
                      >
                        <X className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 text-slate-400 mb-3" />
                      <p className="text-slate-600 font-medium">点击或拖拽上传营业执照</p>
                      <p className="text-sm text-slate-400 mt-1">支持 PDF、JPG、PNG 格式，不超过10MB</p>
                    </>
                  )}
                  <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.jpg,.jpeg,.png" />
                </label>
              </div>
            </div>
          )}

          {stepIndex === 1 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-blue-700" />
                  <h2 className="text-lg font-semibold text-slate-800">联系人信息</h2>
                </div>
                <button
                  onClick={handleAddContact}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  添加联系人
                </button>
              </div>
              <div className="space-y-4">
                {contacts.map((contact, idx) => (
                  <div key={contact.id} className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-blue-600" />
                        <span className="font-medium text-slate-700">联系人 {idx + 1}</span>
                      </div>
                      {contacts.length > 1 && (
                        <button
                          onClick={() => handleRemoveContact(contact.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={contact.name}
                        onChange={(e) => handleContactChange(contact.id, 'name', e.target.value)}
                        placeholder="姓名 *"
                        className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-slate-700 placeholder-slate-400"
                      />
                      <input
                        type="text"
                        value={contact.phone}
                        onChange={(e) => handleContactChange(contact.id, 'phone', e.target.value)}
                        placeholder="手机号 *"
                        className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-slate-700 placeholder-slate-400"
                      />
                      <input
                        type="email"
                        value={contact.email}
                        onChange={(e) => handleContactChange(contact.id, 'email', e.target.value)}
                        placeholder="邮箱 *"
                        className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-slate-700 placeholder-slate-400"
                      />
                      <input
                        type="text"
                        value={contact.position}
                        onChange={(e) => handleContactChange(contact.id, 'position', e.target.value)}
                        placeholder="职位"
                        className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-slate-700 placeholder-slate-400"
                      />
                      <input
                        type="text"
                        value={contact.department}
                        onChange={(e) => handleContactChange(contact.id, 'department', e.target.value)}
                        placeholder="部门"
                        className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-slate-700 placeholder-slate-400 col-span-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stepIndex === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <Link className="w-5 h-5 text-blue-700" />
                <h2 className="text-lg font-semibold text-slate-800">回调与安全配置</h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  回调地址 <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  value={callbackUrl}
                  onChange={(e) => setCallbackUrl(e.target.value)}
                  placeholder="https://your-domain.com/api/callback"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700 placeholder-slate-400"
                />
                <p className="mt-1.5 text-xs text-slate-500">平台事件将通过 POST 请求推送至此地址</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  加密密钥 <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={encryptKey}
                    readOnly
                    placeholder="点击右侧按钮生成密钥"
                    className="flex-1 px-4 py-3 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none text-slate-700 placeholder-slate-400 font-mono text-sm"
                  />
                  <button
                    onClick={generateKey}
                    className="px-5 py-3 bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-800 transition-colors flex items-center gap-2 whitespace-nowrap"
                  >
                    <Shield className="w-4 h-4" />
                    生成密钥
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-slate-500">用于回调签名验证，请妥善保管</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">IP 白名单</label>
                <div className="flex gap-3 mb-3">
                  <input
                    type="text"
                    value={ipInput}
                    onChange={(e) => setIpInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddIp())}
                    placeholder="输入 IP 地址或 CIDR，如 203.0.113.10 或 192.168.1.0/24"
                    className="flex-1 px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700 placeholder-slate-400"
                  />
                  <button
                    onClick={handleAddIp}
                    className="px-5 py-3 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    添加
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ipWhitelist.map((ip) => (
                    <span
                      key={ip}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-full border border-blue-100"
                    >
                      {ip}
                      <button
                        onClick={() => handleRemoveIp(ip)}
                        className="hover:text-blue-900 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                  {ipWhitelist.length === 0 && (
                    <span className="text-sm text-slate-400">暂未添加，留空表示不限制</span>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">事件订阅</label>
                <div className="grid grid-cols-2 gap-3">
                  {EVENT_OPTIONS.map((opt) => {
                    const checked = subscribedEvents.includes(opt.value);
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          checked
                            ? 'border-blue-500 bg-blue-50/60'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleEventToggle(opt.value)}
                          className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                        />
                        <span className={`font-medium ${checked ? 'text-blue-700' : 'text-slate-700'}`}>
                          {opt.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {stepIndex === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <CheckCircle className="w-5 h-5 text-blue-700" />
                <h2 className="text-lg font-semibold text-slate-800">确认申请信息</h2>
              </div>
              <div className="space-y-5">
                <div className="p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-slate-700">企业信息</span>
                  </div>
                  <div className="grid grid-cols-2 gap-y-2.5 gap-x-8 text-sm">
                    <div className="flex">
                      <span className="text-slate-500 w-28 flex-shrink-0">企业名称：</span>
                      <span className="text-slate-800 font-medium">{companyName || '-'}</span>
                    </div>
                    <div className="flex">
                      <span className="text-slate-500 w-28 flex-shrink-0">信用代码：</span>
                      <span className="text-slate-800 font-medium">{creditCode || '-'}</span>
                    </div>
                    <div className="flex col-span-2">
                      <span className="text-slate-500 w-28 flex-shrink-0">注册地址：</span>
                      <span className="text-slate-800">{registeredAddress || '-'}</span>
                    </div>
                    <div className="flex col-span-2">
                      <span className="text-slate-500 w-28 flex-shrink-0">经营范围：</span>
                      <span className="text-slate-800">{businessScope || '-'}</span>
                    </div>
                    <div className="flex">
                      <span className="text-slate-500 w-28 flex-shrink-0">营业执照：</span>
                      <span className="text-slate-800">{businessLicense?.name || '-'}</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-slate-700">联系人信息</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    {contacts.map((c, i) => (
                      <div key={c.id} className="p-3 bg-white rounded-lg border border-slate-100">
                        <div className="font-medium text-slate-800 mb-1">联系人 {i + 1}</div>
                        <div className="text-slate-600">
                          {c.name} · {c.phone} · {c.email}
                          {c.position && ` · ${c.position}`}
                          {c.department && ` · ${c.department}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Link className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-slate-700">回调配置</span>
                  </div>
                  <div className="grid grid-cols-1 gap-y-2.5 gap-x-8 text-sm">
                    <div className="flex">
                      <span className="text-slate-500 w-28 flex-shrink-0">回调地址：</span>
                      <span className="text-slate-800 break-all">{callbackUrl || '-'}</span>
                    </div>
                    <div className="flex">
                      <span className="text-slate-500 w-28 flex-shrink-0">加密密钥：</span>
                      <span className="text-slate-800 font-mono text-xs">{encryptKey || '-'}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="text-slate-500 w-28 flex-shrink-0">IP白名单：</span>
                      <span className="text-slate-800">{ipWhitelist.length ? ipWhitelist.join('、') : '不限制'}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="text-slate-500 w-28 flex-shrink-0">订阅事件：</span>
                      <span className="text-slate-800">
                        {subscribedEvents.length
                          ? subscribedEvents
                              .map((v) => EVENT_OPTIONS.find((o) => o.value === v)?.label)
                              .join('、')
                          : '未订阅'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 p-5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-3">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={agreeProtocol1}
                    onChange={(e) => setAgreeProtocol1(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700">
                    我已阅读并同意
                    <span className="text-blue-700 font-medium mx-1 group-hover:underline">《平台合作协议》</span>
                  </span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={agreeProtocol2}
                    onChange={(e) => setAgreeProtocol2(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700">
                    我已阅读并同意
                    <span className="text-blue-700 font-medium mx-1 group-hover:underline">《数据安全协议》</span>
                  </span>
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center">
          <button
            onClick={handlePrev}
            disabled={stepIndex === 0}
            className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
              stepIndex === 0
                ? 'text-slate-300 bg-slate-100 cursor-not-allowed'
                : 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
          >
            上一步
          </button>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            第 <span className="text-blue-700 font-semibold">{stepIndex + 1}</span> / 4 步
          </div>
          {stepIndex < 3 ? (
            <button
              onClick={handleNext}
              className="px-6 py-3 bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-800 transition-all shadow-lg shadow-blue-700/25 flex items-center gap-2"
            >
              下一步
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!agreeProtocol1 || !agreeProtocol2}
              className={`px-8 py-3 font-medium rounded-lg transition-all flex items-center gap-2 ${
                agreeProtocol1 && agreeProtocol2
                  ? 'bg-blue-700 text-white hover:bg-blue-800 shadow-lg shadow-blue-700/25'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
              提交申请
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyPage;
