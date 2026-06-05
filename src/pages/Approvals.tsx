
import { useState } from 'react';
import { CheckCircle, XCircle, Clock, User, FileText, Filter, ChevronRight } from 'lucide-react';
import { ApprovalStatus, ApprovalStatusLabels, UserRoleLabels } from '../../shared';

interface ApprovalItem {
  id: string;
  taskId: string;
  taskName: string;
  level: 1 | 2;
  levelName: string;
  requester: string;
  requesterRole: string;
  approverId?: string;
  approverName?: string;
  status: ApprovalStatus;
  comments?: string;
  submitTime: Date;
  approveTime?: Date;
  errorRate: number;
  targetErrorRate: number;
}

export default function Approvals() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [selectedApproval, setSelectedApproval] = useState<string | null>(null);
  const [approveComment, setApproveComment] = useState('');

  const approvals: ApprovalItem[] = [
    {
      id: 'ap1',
      taskId: '1',
      taskName: 'SRAM_65nm_抗辐射评估',
      level: 1,
      levelName: '抗辐射工程师验证',
      requester: '王设计',
      requesterRole: 'design_engineer',
      status: ApprovalStatus.PENDING,
      submitTime: new Date(Date.now() - 3600000),
      errorRate: 0.0015,
      targetErrorRate: 0.001
    },
    {
      id: 'ap2',
      taskId: '2',
      taskName: 'MCU_28nm_重离子测试',
      level: 2,
      levelName: '项目总师确认',
      requester: '李工程师',
      requesterRole: 'radiation_engineer',
      status: ApprovalStatus.PENDING,
      submitTime: new Date(Date.now() - 7200000),
      errorRate: 0.0008,
      targetErrorRate: 0.001
    },
    {
      id: 'ap3',
      taskId: '3',
      taskName: 'FPGA_16nm_质子辐照',
      level: 1,
      levelName: '抗辐射工程师验证',
      requester: '张设计',
      requesterRole: 'design_engineer',
      approverName: '李工程师',
      status: ApprovalStatus.APPROVED,
      comments: '模拟结果合理，加固措施有效，同意通过',
      submitTime: new Date(Date.now() - 86400000),
      approveTime: new Date(Date.now() - 43200000),
      errorRate: 0.00075,
      targetErrorRate: 0.001
    },
    {
      id: 'ap4',
      taskId: '4',
      taskName: 'ADC_130nm_中子测试',
      level: 1,
      levelName: '抗辐射工程师验证',
      requester: '赵设计',
      requesterRole: 'design_engineer',
      approverName: '李工程师',
      status: ApprovalStatus.REJECTED,
      comments: '错误率未达标，需要进一步优化加固方案',
      submitTime: new Date(Date.now() - 172800000),
      approveTime: new Date(Date.now() - 129600000),
      errorRate: 0.0025,
      targetErrorRate: 0.001
    },
  ];

  const filteredApprovals = approvals.filter(a => a.status === ApprovalStatus[activeTab.toUpperCase() as keyof typeof ApprovalStatus]);

  const handleApprove = () => {
    console.log('批准:', selectedApproval, approveComment);
    setSelectedApproval(null);
    setApproveComment('');
  };

  const handleReject = () => {
    console.log('拒绝:', selectedApproval, approveComment);
    setSelectedApproval(null);
    setApproveComment('');
  };

  const getStatusBadge = (status: ApprovalStatus) => {
    switch (status) {
      case ApprovalStatus.PENDING:
        return <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">待审批</span>;
      case ApprovalStatus.APPROVED:
        return <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">已通过</span>;
      case ApprovalStatus.REJECTED:
        return <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full">已拒绝</span>;
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">审批中心</h1>
          <p className="text-gray-400 text-sm mt-1">两级审批流程：抗辐射工程师验证 → 项目总师确认</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">待审批</p>
              <p className="text-2xl font-bold text-yellow-400 mt-1">
                {approvals.filter(a => a.status === ApprovalStatus.PENDING).length}
              </p>
            </div>
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">已通过</p>
              <p className="text-2xl font-bold text-green-400 mt-1">
                {approvals.filter(a => a.status === ApprovalStatus.APPROVED).length}
              </p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">已拒绝</p>
              <p className="text-2xl font-bold text-red-400 mt-1">
                {approvals.filter(a => a.status === ApprovalStatus.REJECTED).length}
              </p>
            </div>
            <div className="p-3 bg-red-500/20 rounded-lg">
              <XCircle className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-xl mb-6 overflow-hidden">
        <div className="flex border-b border-white/10">
          {(['pending', 'approved', 'rejected'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-400/5'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab === 'pending' ? '待审批' : tab === 'approved' ? '已通过' : '已拒绝'}
              <span className="ml-2 px-2 py-0.5 rounded-full bg-white/10 text-xs">
                {approvals.filter(a => a.status === ApprovalStatus[tab.toUpperCase() as keyof typeof ApprovalStatus]).length}
              </span>
            </button>
          ))}
        </div>

        <div className="p-6">
          {filteredApprovals.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">暂无{activeTab === 'pending' ? '待审批' : activeTab === 'approved' ? '已通过' : '已拒绝'}的审批项</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApprovals.map(approval => (
                <div
                  key={approval.id}
                  className={`p-4 rounded-lg border transition-all cursor-pointer ${
                    selectedApproval === approval.id
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                  onClick={() => setSelectedApproval(approval.id === selectedApproval ? null : approval.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        approval.level === 1 ? 'bg-blue-500/20' : 'bg-purple-500/20'
                      }`}>
                        <User className={`w-5 h-5 ${approval.level === 1 ? 'text-blue-400' : 'text-purple-400'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-white font-medium">{approval.taskName}</h3>
                          {getStatusBadge(approval.status)}
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm">
                          <span className="text-gray-400">
                            第 {approval.level} 级 · {approval.levelName}
                          </span>
                          <span className="text-gray-500">|</span>
                          <span className="text-gray-400">
                            申请人：{approval.requester} ({UserRoleLabels[approval.requesterRole as keyof typeof UserRoleLabels]})
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-sm text-gray-400">错误率</p>
                        <p className={`font-semibold ${
                          approval.errorRate <= approval.targetErrorRate ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {approval.errorRate.toExponential(2)}
                        </p>
                      </div>
                      <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${
                        selectedApproval === approval.id ? 'rotate-90' : ''
                      }`} />
                    </div>
                  </div>

                  {selectedApproval === approval.id && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="p-3 bg-white/5 rounded-lg">
                          <p className="text-gray-500 text-xs">提交时间</p>
                          <p className="text-white text-sm">{new Date(approval.submitTime).toLocaleString('zh-CN')}</p>
                        </div>
                        <div className="p-3 bg-white/5 rounded-lg">
                          <p className="text-gray-500 text-xs">目标错误率</p>
                          <p className="text-white text-sm">{approval.targetErrorRate.toExponential(2)}</p>
                        </div>
                        <div className="p-3 bg-white/5 rounded-lg">
                          <p className="text-gray-500 text-xs">当前错误率</p>
                          <p className={`text-sm ${
                            approval.errorRate <= approval.targetErrorRate ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {approval.errorRate.toExponential(2)}
                          </p>
                        </div>
                      </div>

                      {approval.comments && (
                        <div className="mb-4 p-3 bg-white/5 rounded-lg">
                          <p className="text-gray-500 text-xs mb-1">
                            {approval.status === ApprovalStatus.APPROVED ? '批准意见' : '拒绝原因'}
                          </p>
                          <p className="text-white text-sm">{approval.comments}</p>
                          {approval.approveTime && (
                            <p className="text-gray-500 text-xs mt-2">
                              处理时间：{new Date(approval.approveTime).toLocaleString('zh-CN')}
                              {approval.approverName && ` · ${approval.approverName}`}
                            </p>
                          )}
                        </div>
                      )}

                      {approval.status === ApprovalStatus.PENDING && (
                        <div>
                          <textarea
                            value={approveComment}
                            onChange={(e) => setApproveComment(e.target.value)}
                            placeholder="输入审批意见（可选）..."
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 resize-none mb-4"
                            rows={2}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <div className="flex gap-3">
                            <button
                              onClick={(e) => { e.stopPropagation(); handleApprove(); }}
                              className="px-6 py-2 rounded-lg bg-green-500/20 text-green-400 border border-green-500/50 hover:bg-green-500/30 transition-colors flex items-center gap-2"
                            >
                              <CheckCircle className="w-4 h-4" />
                              通过
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleReject(); }}
                              className="px-6 py-2 rounded-lg bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30 transition-colors flex items-center gap-2"
                            >
                              <XCircle className="w-4 h-4" />
                              拒绝
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
