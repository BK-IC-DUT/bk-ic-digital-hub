// BK-IC Admin Recruitment Pipeline, In-Person Interview Scheduling, Waitlist & Onboarding (BCN & SysAdmin Only)
import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import type { Application, RecruitmentWaitlistEntry, UnitId } from '../../types';
import { getRecruitmentPhase, formatVNDateDisplay } from '../../utils/recruitmentSchedule';
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  UserPlus,
  Download,
  X,
  ExternalLink,
  ChevronRight,
  Calendar,
  MapPin,
  Mail,
  Send,
  Bell,
  Trash2,
  Copy,
  Check,
  ShieldAlert,
  Users,
  Save,
  RefreshCw
} from 'lucide-react';

function normalizeStatus(status: Application['status']) {
  return status === 'under_review' ? 'interview_invited' : status;
}

function isSafeHttpUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function csvCell(raw: unknown): string {
  const str = String(raw ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export const AdminApplicationsPage: React.FC = () => {
  const {
    currentUser,
    currentRole,
    applications,
    reloadApplications,
    updateApplication,
    bulkInviteInterview,
    convertApplicationToMember,
    resendApplicationWelcome,
    deleteApplication,
    committees,
    siteSettings
  } = useApp();

  const canManageRecruitment = Boolean(
    currentUser &&
      (currentRole === 'admin' ||
        currentRole === 'sysadmin' ||
        currentUser.role === 'admin' ||
        currentUser.role === 'sysadmin' ||
        currentUser.unit === 'BN')
  );

  // View Tab & Filters
  const [activeView, setActiveView] = useState<'applications' | 'waitlist'>('applications');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [facultyFilter, setFacultyFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Feedback Toast
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  // Multi-select for Bulk In-Person Interview Invite
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkInterview, setBulkInterview] = useState({
    date: '',
    time: '',
    location: 'Trường ĐH Bách khoa – ĐHĐN (54 Nguyễn Lương Bằng)',
    notes: 'Vui lòng có mặt trước 10 phút và mang theo thẻ sinh viên.',
    sendEmail: true
  });
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);

  // Single Review & Action Modal
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [interviewForm, setInterviewForm] = useState({
    date: '',
    time: '',
    location: 'Trường ĐH Bách khoa – ĐHĐN (54 Nguyễn Lương Bằng)',
    notes: ''
  });
  const [sendInterviewEmail, setSendInterviewEmail] = useState(true);
  const [assignedCommittee, setAssignedCommittee] = useState<UnitId>('BTV');
  const [sendWelcomeEmail, setSendWelcomeEmail] = useState(true);
  const [sendRejectEmail, setSendRejectEmail] = useState(true);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [generatedInviteLink, setGeneratedInviteLink] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Waitlist State
  const [waitlist, setWaitlist] = useState<RecruitmentWaitlistEntry[]>([]);
  const [waitlistBatchId, setWaitlistBatchId] = useState<string>(siteSettings.recruitmentBatchId || 'batch-2026-01');
  const [loadingWaitlist, setLoadingWaitlist] = useState(false);
  const [notifyingWaitlist, setNotifyingWaitlist] = useState(false);

  const loadWaitlist = async () => {
    if (!canManageRecruitment) return;
    setLoadingWaitlist(true);
    try {
      const res = await api.cms.getRecruitmentWaitlist();
      if (res.success) {
        setWaitlist(res.waitlist || []);
        setWaitlistBatchId(res.currentBatchId || siteSettings.recruitmentBatchId || 'batch-2026-01');
      }
    } catch {
      // handled silently
    } finally {
      setLoadingWaitlist(false);
    }
  };

  useEffect(() => {
    if (canManageRecruitment) {
      reloadApplications();
      loadWaitlist();
    }
  }, [canManageRecruitment]);

  const appList = Array.isArray(applications) ? applications : [];

  const faculties = useMemo(() => {
    const set = new Set<string>();
    appList.forEach(a => {
      if (a?.faculty) set.add(a.faculty);
    });
    return Array.from(set).sort();
  }, [appList]);

  const stats = useMemo(() => {
    return {
      total: appList.length,
      pending: appList.filter(a => a && a.status === 'pending').length,
      interviewInvited: appList.filter(a => a && normalizeStatus(a.status) === 'interview_invited').length,
      approved: appList.filter(a => a && a.status === 'approved').length,
      rejected: appList.filter(a => a && a.status === 'rejected').length
    };
  }, [appList]);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appList.filter(a => {
      if (!a) return false;
      const normStatus = normalizeStatus(a.status);
      const matchStatus = statusFilter === 'all' || normStatus === statusFilter;
      const matchFaculty = facultyFilter === 'all' || a.faculty === facultyFilter;
      const matchSearch =
        !q ||
        (a.fullName || '').toLowerCase().includes(q) ||
        (a.studentId || '').toLowerCase().includes(q) ||
        (a.id || '').toLowerCase().includes(q) ||
        (a.email || '').toLowerCase().includes(q);
      return matchStatus && matchFaculty && matchSearch;
    });
  }, [appList, statusFilter, facultyFilter, search]);

  const selectableFilteredIds = useMemo(
    () =>
      filteredApps
        .filter(a => {
          const norm = normalizeStatus(a.status);
          return norm === 'pending' || norm === 'interview_invited';
        })
        .map(a => a.id),
    [filteredApps]
  );

  const toggleSelectOne = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectableFilteredIds.length === 0) return;
    const allSelected = selectableFilteredIds.every(id => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds(prev => prev.filter(id => !selectableFilteredIds.includes(id)));
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...selectableFilteredIds])));
    }
  };

  const handleOpenReview = (app: Application) => {
    setSelectedApp(app);
    setReviewNotes(app.reviewNotes || '');
    setInterviewForm({
      date: app.interview?.date || '',
      time: app.interview?.time || '',
      location: app.interview?.location || 'Trường ĐH Bách khoa – ĐHĐN (54 Nguyễn Lương Bằng)',
      notes: app.interview?.notes || ''
    });
    setSendInterviewEmail(true);
    setAssignedCommittee('BTV');
    setSendWelcomeEmail(true);
    setSendRejectEmail(true);
    setShowRejectConfirm(false);
    setShowDeleteConfirm(false);
    setGeneratedInviteLink(null);
    setCopiedLink(false);
  };

  const handleSaveNotesOnly = async () => {
    if (!selectedApp) return;
    setIsActionLoading(true);
    try {
      const res = await updateApplication(selectedApp.id, { reviewNotes });
      setSelectedApp(res.application);
      showToast('success', 'Đã lưu ghi chú hội đồng phỏng vấn.');
    } catch (err: any) {
      showToast('error', err?.message || 'Không thể lưu ghi chú.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleApproveInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    if (!interviewForm.date.trim() || !interviewForm.time.trim() || !interviewForm.location.trim()) {
      showToast('error', 'Vui lòng điền đầy đủ Ngày, Giờ và Địa điểm phỏng vấn trực tiếp.');
      return;
    }

    setIsActionLoading(true);
    try {
      const alreadyInvited = normalizeStatus(selectedApp.status) === 'interview_invited';
      const res = await updateApplication(selectedApp.id, {
        status: 'interview_invited',
        reviewNotes,
        interview: {
          date: interviewForm.date.trim(),
          time: interviewForm.time.trim(),
          location: interviewForm.location.trim(),
          notes: interviewForm.notes.trim() || undefined
        },
        sendEmail: sendInterviewEmail,
        resendInterviewEmail: alreadyInvited
      });
      setSelectedApp(res.application);
      showToast('success', res.message);
    } catch (err: any) {
      showToast('error', err?.message || 'Không thể cập nhật lịch phỏng vấn.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleBulkInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    if (!bulkInterview.date.trim() || !bulkInterview.time.trim() || !bulkInterview.location.trim()) {
      showToast('error', 'Vui lòng điền đầy đủ Ngày, Giờ và Địa điểm phỏng vấn trực tiếp.');
      return;
    }

    setIsBulkSubmitting(true);
    try {
      const res = await bulkInviteInterview({
        applicationIds: selectedIds,
        interview: {
          date: bulkInterview.date.trim(),
          time: bulkInterview.time.trim(),
          location: bulkInterview.location.trim(),
          notes: bulkInterview.notes.trim() || undefined
        },
        sendEmail: bulkInterview.sendEmail
      });
      showToast('success', res.message);
      setSelectedIds([]);
      setShowBulkModal(false);
    } catch (err: any) {
      showToast('error', err?.message || 'Không thể gửi lịch phỏng vấn hàng loạt.');
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const handleConvertMember = async () => {
    if (!selectedApp) return;
    setIsActionLoading(true);
    try {
      const res = await convertApplicationToMember(
        selectedApp.id,
        assignedCommittee,
        undefined,
        sendWelcomeEmail
      );
      if (res.inviteLink) {
        setGeneratedInviteLink(res.inviteLink);
      }
      if (res.application) {
        setSelectedApp(res.application);
      } else {
        setSelectedApp(prev => (prev ? { ...prev, status: 'approved' } : prev));
      }
      setSelectedIds(prev => prev.filter(id => id !== selectedApp.id));
      showToast('success', res.message || 'Đã kết nạp thành viên chính thức thành công!');
    } catch (err: any) {
      showToast('error', err?.message || 'Không thể kết nạp thành viên.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleResendWelcome = async () => {
    if (!selectedApp) return;
    setIsActionLoading(true);
    try {
      const res = await resendApplicationWelcome(selectedApp.id);
      if (res.inviteLink) {
        setGeneratedInviteLink(res.inviteLink);
      }
      if (res.application) {
        setSelectedApp(res.application);
      }
      showToast('success', res.message);
    } catch (err: any) {
      showToast('error', err?.message || 'Không thể gửi lại email kích hoạt.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!selectedApp) return;
    setIsActionLoading(true);
    try {
      const res = await updateApplication(selectedApp.id, {
        status: 'rejected',
        reviewNotes,
        sendEmail: sendRejectEmail
      });
      setSelectedApp(res.application);
      setShowRejectConfirm(false);
      setSelectedIds(prev => prev.filter(id => id !== selectedApp.id));
      const deliveredViaSmtp =
        res.emailDelivery?.deliveryMethod === 'smtp' && res.emailDelivery?.success;
      showToast(
        'success',
        sendRejectEmail
          ? deliveredViaSmtp
            ? `Đã cập nhật trạng thái Chưa phù hợp và gửi email cảm ơn tới ${selectedApp.email}.`
            : `Đã cập nhật trạng thái Chưa phù hợp (email cảm ơn đã lưu vào Hộp thư Quản trị).`
          : 'Đã cập nhật trạng thái hồ sơ sang Chưa phù hợp.'
      );
    } catch (err: any) {
      showToast('error', err?.message || 'Không thể cập nhật trạng thái từ chối.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedApp) return;
    setIsActionLoading(true);
    try {
      const deletedId = selectedApp.id;
      const res = await deleteApplication(deletedId);
      setSelectedIds(prev => prev.filter(id => id !== deletedId));
      setSelectedApp(null);
      showToast('success', res.message);
    } catch (err: any) {
      showToast('error', err?.message || 'Không thể xóa hồ sơ.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleNotifyWaitlist = async () => {
    setNotifyingWaitlist(true);
    try {
      const res = await api.cms.notifyRecruitmentWaitlist();
      showToast('success', res.message);
      await loadWaitlist();
    } catch (err: any) {
      showToast('error', err?.message || 'Không thể gửi thông báo tới danh sách chờ.');
    } finally {
      setNotifyingWaitlist(false);
    }
  };

  const handleExportApplicationsCSV = () => {
    const headers = [
      'Mã hồ sơ',
      'Họ tên',
      'MSSV',
      'Giới tính',
      'Ngày sinh',
      'Lớp sinh hoạt',
      'Ngành',
      'Khoa',
      'Trường',
      'Địa chỉ',
      'Email',
      'SĐT liên lạc',
      'Facebook',
      'Kỹ năng mềm',
      'Dự án nổi bật',
      'Động lực vào BK-IC',
      'Trạng thái',
      'Lịch phỏng vấn trực tiếp',
      'Ngày nộp'
    ];
    const rows = filteredApps.map(a => {
      const norm = normalizeStatus(a.status);
      const statusLabel =
        norm === 'approved'
          ? 'Đã kết nạp'
          : norm === 'interview_invited'
            ? 'Mời phỏng vấn'
            : norm === 'rejected'
              ? 'Chưa phù hợp'
              : 'Chờ duyệt';
      const scheduleLabel = a.interview
        ? `${formatVNDateDisplay(a.interview.date)} ${a.interview.time} - ${a.interview.location}`
        : '';
      return [
        csvCell(a.id),
        csvCell(a.fullName),
        csvCell(a.studentId),
        csvCell(a.gender || ''),
        csvCell(formatVNDateDisplay(a.dateOfBirth)),
        csvCell(a.classId || ''),
        csvCell(a.major || ''),
        csvCell(a.faculty),
        csvCell(a.school || ''),
        csvCell(a.address || ''),
        csvCell(a.email),
        csvCell(a.phone || ''),
        csvCell(a.facebookUrl || ''),
        csvCell(a.skills || ''),
        csvCell(a.featuredProject || ''),
        csvCell(a.motivation || ''),
        csvCell(statusLabel),
        csvCell(scheduleLabel),
        csvCell(new Date(a.submittedAt).toLocaleDateString('vi-VN'))
      ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ho_so_tuyen_thanh_vien_bkic_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportWaitlistCSV = () => {
    const headers = ['Email', 'Họ tên', 'MSSV', 'Ngày đăng ký', 'Trạng thái báo tin'];
    const rows = waitlist.map(w => [
      csvCell(w.email),
      csvCell(w.fullName || ''),
      csvCell(w.studentId || ''),
      csvCell(new Date(w.createdAt).toLocaleDateString('vi-VN')),
      csvCell(w.batchIdNotified === waitlistBatchId ? 'Đã thông báo đợt này' : 'Chưa thông báo')
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `waitlist_tuyen_quan_bkic_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!canManageRecruitment) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 sm:p-12 text-center space-y-4 max-w-xl mx-auto mt-8">
        <div className="h-14 w-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-white">Khu vực giới hạn quyền truy cập</h2>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Chỉ <strong>Ban Chủ nhiệm (BCN)</strong> và <strong>Quản trị Hệ thống (SysAdmin)</strong> mới có quyền xem hồ sơ ứng tuyển, gửi email mời phỏng vấn và kết nạp thành viên mới.
        </p>
      </div>
    );
  }

  const recruitmentPhase = getRecruitmentPhase(siteSettings);
  const pendingWaitlistCount = waitlist.filter(w => w.batchIdNotified !== waitlistBatchId).length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[60] max-w-md rounded-2xl border px-4 py-3 text-xs font-semibold shadow-2xl flex items-start gap-2.5 ${
            toast.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200'
              : 'bg-rose-950/95 border-rose-500/50 text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{toast.text}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Quản trị Tuyển Thành Viên (3 Vòng)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Xét duyệt hồ sơ chung, gửi email mời phỏng vấn trực tiếp và kết nạp thành viên chính thức (chỉ BCN &amp; SysAdmin).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              reloadApplications();
              loadWaitlist();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Làm mới</span>
          </button>

          {activeView === 'applications' ? (
            <button
              type="button"
              onClick={handleExportApplicationsCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition"
            >
              <Download className="h-4 w-4" />
              <span>Xuất CSV Ứng viên</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleExportWaitlistCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition"
            >
              <Download className="h-4 w-4" />
              <span>Xuất CSV Waitlist</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="text-[11px] font-semibold text-slate-400 uppercase">Tổng hồ sơ</div>
          <div className="text-2xl font-extrabold text-white mt-1">{stats.total}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Đợt: {siteSettings.recruitmentBatchId || 'batch-2026-01'}</div>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-slate-900 p-4">
          <div className="text-[11px] font-semibold text-amber-400 uppercase">Chờ duyệt (Vòng 1)</div>
          <div className="text-2xl font-extrabold text-amber-300 mt-1">{stats.pending}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Cần sàng lọc hồ sơ</div>
        </div>
        <div className="rounded-2xl border border-sky-500/20 bg-slate-900 p-4">
          <div className="text-[11px] font-semibold text-sky-400 uppercase">Mời PV trực tiếp (Vòng 2)</div>
          <div className="text-2xl font-extrabold text-sky-300 mt-1">{stats.interviewInvited}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Đã xếp lịch phỏng vấn</div>
        </div>
        <div className="rounded-2xl border border-emerald-500/20 bg-slate-900 p-4">
          <div className="text-[11px] font-semibold text-emerald-400 uppercase">Đã kết nạp (Vòng 3)</div>
          <div className="text-2xl font-extrabold text-emerald-300 mt-1">{stats.approved}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Thành viên chính thức</div>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveView('applications')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeView === 'applications'
                ? 'bg-sky-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Hồ sơ ứng tuyển ({stats.total})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('waitlist')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeView === 'waitlist'
                ? 'bg-sky-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bell className="h-3.5 w-3.5" />
            <span>Danh sách chờ ({waitlist.length})</span>
          </button>
        </div>

        {activeView === 'applications' && selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setShowBulkModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md shadow-sky-900/30 transition"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Duyệt &amp; Mời phỏng vấn hàng loạt ({selectedIds.length} hồ sơ)</span>
          </button>
        )}
      </div>

      {/* ================================================================
          VIEW 1: APPLICATIONS TABLE
      ================================================================ */}
      {activeView === 'applications' && (
        <>
          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-900 p-3 rounded-2xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="pending">Chờ duyệt (Vòng 1)</option>
                <option value="interview_invited">Mời phỏng vấn (Vòng 2)</option>
                <option value="approved">Đã kết nạp (Vòng 3)</option>
                <option value="rejected">Chưa phù hợp</option>
              </select>

              <select
                value={facultyFilter}
                onChange={e => setFacultyFilter(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none max-w-[240px]"
              >
                <option value="all">Tất cả các Khoa</option>
                {faculties.map(f => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full md:w-auto md:min-w-[290px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Tìm theo mã hồ sơ, họ tên, MSSV, email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-700 bg-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 font-semibold">
                    <th className="py-3.5 pl-4 pr-2 w-10">
                      <input
                        type="checkbox"
                        checked={
                          selectableFilteredIds.length > 0 &&
                          selectableFilteredIds.every(id => selectedIds.includes(id))
                        }
                        onChange={toggleSelectAll}
                        className="rounded border-slate-600 bg-slate-800 text-sky-500"
                        title="Chọn tất cả hồ sơ chưa kết nạp"
                      />
                    </th>
                    <th className="py-3.5 px-3">Mã &amp; Ứng viên</th>
                    <th className="py-3.5 px-3">Khoa &amp; Lớp</th>
                    <th className="py-3.5 px-3">Lịch Phỏng vấn Trực tiếp</th>
                    <th className="py-3.5 px-3">Trạng thái</th>
                    <th className="py-3.5 px-4 text-right">Xử lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {filteredApps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        Chưa có hồ sơ ứng tuyển nào phù hợp bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    filteredApps.map(app => {
                      const norm = normalizeStatus(app.status);
                      const isChecked = selectedIds.includes(app.id);
                      return (
                        <tr key={app.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-3 pl-4 pr-2">
                            <input
                              type="checkbox"
                              disabled={norm === 'approved'}
                              checked={isChecked}
                              onChange={() => toggleSelectOne(app.id)}
                              className="rounded border-slate-600 bg-slate-800 text-sky-500 disabled:opacity-30"
                            />
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-mono text-[11px] font-bold text-sky-400">{app.id}</div>
                            <div className="font-semibold text-white">{app.fullName}</div>
                            <div className="text-[11px] font-mono text-slate-400">
                              {app.studentId} · {app.email}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-slate-200">{app.faculty}</div>
                            <div className="text-[11px] text-slate-400">
                              {app.classId} · Khóa {app.academicYear}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            {app.interview ? (
                              <div className="space-y-0.5">
                                <div className="text-sky-300 font-semibold flex items-center gap-1">
                                  <Calendar className="h-3 w-3 shrink-0" />
                                  <span>
                                    {formatVNDateDisplay(app.interview.date)} · {app.interview.time}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400 truncate max-w-[220px]" title={app.interview.location}>
                                  {app.interview.location}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500">Chưa xếp lịch</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                norm === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : norm === 'interview_invited'
                                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                    : norm === 'rejected'
                                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {norm === 'approved'
                                ? '✓ Đã kết nạp'
                                : norm === 'interview_invited'
                                  ? 'Mời PV trực tiếp'
                                  : norm === 'rejected'
                                    ? 'Chưa phù hợp'
                                    : 'Chờ duyệt V1'}
                            </span>
                            <div className="text-[10px] text-slate-500 mt-1 font-mono">
                              Nộp: {new Date(app.submittedAt).toLocaleDateString('vi-VN')}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleOpenReview(app)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-600/25 text-sky-300 border border-sky-500/40 hover:bg-sky-600 hover:text-white transition font-semibold"
                            >
                              <span>Chi tiết</span>
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ================================================================
          VIEW 2: WAITLIST TABLE & ONE-CLICK OPEN BROADCAST
      ================================================================ */}
      {activeView === 'waitlist' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Bell className="h-4 w-4 text-sky-400" />
                <span>Danh sách Sinh viên đăng ký nhận thông báo sớm</span>
              </div>
              <p className="text-xs text-slate-400">
                Hiện có <strong className="text-white">{pendingWaitlistCount}</strong> email chưa được báo tin cho đợt{' '}
                <span className="font-mono text-sky-400">{waitlistBatchId}</span>.
                {recruitmentPhase.phase !== 'open' &&
                  ' (Cần bật trạng thái Đang mở tuyển trong Cấu hình Hệ thống để gửi thông báo.)'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNotifyWaitlist}
              disabled={notifyingWaitlist || recruitmentPhase.phase !== 'open' || pendingWaitlistCount === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {notifyingWaitlist
                  ? 'Đang gửi thông báo...'
                  : `Gửi thông báo mở tuyển (${pendingWaitlistCount})`}
              </span>
            </button>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-800/50 text-slate-400 font-semibold">
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Họ tên / MSSV</th>
                    <th className="py-3.5 px-4">Ngày đăng ký</th>
                    <th className="py-3.5 px-4">Trạng thái thông báo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {loadingWaitlist ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-slate-500">
                        Đang tải danh sách chờ...
                      </td>
                    </tr>
                  ) : waitlist.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-slate-500">
                        Chưa có sinh viên nào đăng ký danh sách chờ.
                      </td>
                    </tr>
                  ) : (
                    waitlist.map(w => {
                      const isNotified = w.batchIdNotified === waitlistBatchId;
                      return (
                        <tr key={w.id} className="hover:bg-slate-800/40">
                          <td className="py-3 px-4 font-mono text-white">{w.email}</td>
                          <td className="py-3 px-4">
                            <span className="text-slate-200">{w.fullName || '—'}</span>
                            {w.studentId && (
                              <span className="ml-2 font-mono text-[11px] text-slate-400">({w.studentId})</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-400">
                            {new Date(w.createdAt).toLocaleDateString('vi-VN')}
                          </td>
                          <td className="py-3 px-4">
                            {isNotified ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                Đã báo tin đợt này
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                Chờ gửi thông báo
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          MODAL 1: BULK IN-PERSON INTERVIEW INVITE
      ================================================================ */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="text-[11px] font-mono text-sky-400 uppercase">Vòng 2 · Mời hàng loạt</div>
                <h3 className="text-lg font-bold">
                  Xếp lịch Phỏng vấn Trực tiếp ({selectedIds.length} hồ sơ)
                </h3>
              </div>
              <button onClick={() => setShowBulkModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBulkInviteSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Ngày phỏng vấn *</label>
                  <input
                    type="date"
                    required
                    value={bulkInterview.date}
                    onChange={e => setBulkInterview({ ...bulkInterview, date: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Khung giờ *</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: 08:30 - 11:00"
                    value={bulkInterview.time}
                    onChange={e => setBulkInterview({ ...bulkInterview, time: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Phòng / Địa điểm trực tiếp *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Phòng A102 - Trường ĐH Bách khoa ĐHĐN"
                  value={bulkInterview.location}
                  onChange={e => setBulkInterview({ ...bulkInterview, location: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Lưu ý chuẩn bị (tùy chọn)</label>
                <textarea
                  rows={2}
                  value={bulkInterview.notes}
                  onChange={e => setBulkInterview({ ...bulkInterview, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bulkInterview.sendEmail}
                  onChange={e => setBulkInterview({ ...bulkInterview, sendEmail: e.target.checked })}
                  className="rounded border-slate-600 bg-slate-800 text-sky-500"
                />
                <span>Tự động gửi email mời phỏng vấn trực tiếp cho từng ứng viên đã chọn</span>
              </label>

              {bulkInterview.sendEmail && selectedIds.length > 30 && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-[11px] text-amber-200 leading-relaxed">
                  Mẹo: Khi dùng gói email miễn phí (Resend 100/ngày, Brevo 300/ngày), bạn nên gửi theo từng đợt 20–30 hồ sơ để tránh chạm giới hạn gửi/ngày.
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isBulkSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isBulkSubmitting ? 'Đang xử lý...' : 'Duyệt & Gửi lời mời'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================
          MODAL 2: DETAIL, ROUND 2 INTERVIEW & ROUND 3 ONBOARDING
      ================================================================ */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-7 space-y-5 text-white shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-3 gap-3">
              <div>
                <div className="text-[11px] font-mono text-sky-400">
                  HỒ SƠ {selectedApp.id} {selectedApp.recruitmentBatch ? `· ${selectedApp.recruitmentBatch}` : ''}
                </div>
                <h3 className="text-lg font-bold text-white mt-0.5">{selectedApp.fullName}</h3>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-white p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Profile Info (All Part 1 Google Form fields) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
              <div>
                <span className="text-slate-400 block">MSSV &amp; Giới tính:</span>
                <span className="font-mono text-white font-semibold">{selectedApp.studentId}</span>
                {selectedApp.gender && <span className="text-slate-300"> · {selectedApp.gender}</span>}
              </div>
              <div>
                <span className="text-slate-400 block">Ngày sinh:</span>
                <span className="text-white">
                  {selectedApp.dateOfBirth ? formatVNDateDisplay(selectedApp.dateOfBirth) : 'Chưa cung cấp'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Email liên hệ:</span>
                <span className="text-white break-all">{selectedApp.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Số điện thoại liên lạc:</span>
                <span className="text-white">{selectedApp.phone || 'Chưa cung cấp'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Lớp sinh hoạt &amp; Ngành:</span>
                <span className="text-white">
                  {selectedApp.classId} (Khóa {selectedApp.academicYear})
                  {selectedApp.major ? ` · ${selectedApp.major}` : ''}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Khoa &amp; Trường:</span>
                <span className="text-white">
                  {selectedApp.faculty}
                  {selectedApp.school ? ` · ${selectedApp.school}` : ''}
                </span>
              </div>
              {selectedApp.address && (
                <div className="sm:col-span-2">
                  <span className="text-slate-400 block">Địa chỉ:</span>
                  <span className="text-white">{selectedApp.address}</span>
                </div>
              )}
              {selectedApp.facebookUrl && isSafeHttpUrl(selectedApp.facebookUrl) && (
                <div className="sm:col-span-2 flex items-center justify-between gap-3 pt-1 border-t border-slate-700/60">
                  <span className="text-slate-400 shrink-0">Link Facebook:</span>
                  <a
                    href={selectedApp.facebookUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-sky-400 hover:underline flex items-center gap-1 font-mono truncate"
                  >
                    <span className="truncate">{selectedApp.facebookUrl}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              )}
            </div>

            {/* Part 2: Kỹ năng, Thành tựu & Động lực */}
            <div className="space-y-2.5 text-xs">
              {selectedApp.skills && (
                <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/40">
                  <strong className="text-sky-400 block mb-1">Kỹ năng mềm:</strong>
                  <p className="text-slate-200 leading-relaxed whitespace-pre-line">{selectedApp.skills}</p>
                </div>
              )}

              {selectedApp.featuredProject && (
                <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/40">
                  <strong className="text-emerald-400 block mb-1">Dự án thú vị nhất, vai trò &amp; bài học:</strong>
                  <p className="text-slate-200 leading-relaxed whitespace-pre-line">{selectedApp.featuredProject}</p>
                </div>
              )}

              {selectedApp.motivation && (
                <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/40">
                  <strong className="text-slate-300 block mb-1">Điều thúc đẩy đăng ký vào BK-IC:</strong>
                  <p className="text-slate-200 leading-relaxed whitespace-pre-line">{selectedApp.motivation}</p>
                </div>
              )}

              {selectedApp.portfolioUrl && isSafeHttpUrl(selectedApp.portfolioUrl) && (
                <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/40 flex items-center justify-between gap-3">
                  <span className="text-slate-400 shrink-0">CV / Portfolio:</span>
                  <a
                    href={selectedApp.portfolioUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-sky-400 hover:underline flex items-center gap-1 font-mono truncate"
                  >
                    <span className="truncate">{selectedApp.portfolioUrl}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              )}
            </div>

            {/* Internal Review Notes */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-300">Ghi chú nội bộ của Hội đồng (ẩn với ứng viên)</label>
                <button
                  type="button"
                  onClick={handleSaveNotesOnly}
                  disabled={isActionLoading}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold disabled:opacity-50"
                >
                  <Save className="h-3 w-3" />
                  <span>Lưu ghi chú</span>
                </button>
              </div>
              <textarea
                rows={2}
                placeholder="Ghi chú ấn tượng buổi phỏng vấn trực tiếp, thế mạnh phù hợp ban nào..."
                value={reviewNotes}
                onChange={e => setReviewNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* ROUND 2: IN-PERSON INTERVIEW SCHEDULING */}
            {selectedApp.status !== 'approved' && (
              <form
                onSubmit={handleApproveInterview}
                className="rounded-2xl bg-sky-950/35 border border-sky-500/30 p-4 space-y-3 text-xs"
              >
                <div className="font-bold text-sky-300 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Vòng 2 ·{' '}
                    {normalizeStatus(selectedApp.status) === 'interview_invited'
                      ? 'Cập nhật Lịch Phỏng vấn Trực tiếp'
                      : 'Duyệt & Gửi Email Mời Phỏng vấn Trực tiếp'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Ngày phỏng vấn *</label>
                    <input
                      type="date"
                      required
                      value={interviewForm.date}
                      onChange={e => setInterviewForm({ ...interviewForm, date: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Giờ phỏng vấn *</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: 09:00 - 09:30"
                      value={interviewForm.time}
                      onChange={e => setInterviewForm({ ...interviewForm, time: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Phòng / Địa điểm trực tiếp *</label>
                  <div className="relative">
                    <MapPin className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="VD: Phòng A102 - Trường ĐH Bách khoa ĐHĐN"
                      value={interviewForm.location}
                      onChange={e => setInterviewForm({ ...interviewForm, location: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-800 pl-8 pr-3 py-2 text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Lưu ý cho ứng viên (hiển thị trong email &amp; trang tra cứu)</label>
                  <input
                    type="text"
                    placeholder="VD: Mang theo thẻ sinh viên, đến trước 10 phút..."
                    value={interviewForm.notes}
                    onChange={e => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendInterviewEmail}
                      onChange={e => setSendInterviewEmail(e.target.checked)}
                      className="rounded border-slate-600 bg-slate-800 text-sky-500"
                    />
                    <span>Gửi email mời phỏng vấn tới ứng viên</span>
                  </label>

                  <button
                    type="submit"
                    disabled={isActionLoading}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold transition disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {normalizeStatus(selectedApp.status) === 'interview_invited'
                        ? 'Cập nhật lịch & Gửi lại email'
                        : 'Duyệt & Gửi email mời PV'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* ROUND 3: OFFICIAL MEMBER ONBOARDING */}
            <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/30 p-4 space-y-3 text-xs">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" />
                <span>
                  Vòng 3 ·{' '}
                  {selectedApp.status === 'approved'
                    ? 'Đã Công nhận Thành viên Chính thức'
                    : 'Công nhận & Kết nạp Thành viên Chính thức'}
                </span>
              </div>

              {selectedApp.status === 'approved' ? (
                <div className="space-y-3">
                  <p className="text-slate-300">
                    Ứng viên đã được kết nạp thành thành viên chính thức. Bạn có thể gửi lại email kích hoạt Portal (hiệu lực 72 giờ) nếu tân thành viên chưa kịp đặt mật khẩu.
                  </p>
                  <button
                    type="button"
                    onClick={handleResendWelcome}
                    disabled={isActionLoading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition disabled:opacity-50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Gửi lại email kích hoạt Portal (72h)</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <select
                      value={assignedCommittee}
                      onChange={e => setAssignedCommittee(e.target.value as UnitId)}
                      className="rounded-xl border border-emerald-500/40 bg-slate-800 px-3 py-2 text-xs text-white focus:outline-none flex-1"
                    >
                      {committees.map(c => (
                        <option key={c.id} value={c.id}>
                          Tiếp nhận vào: {c.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleConvertMember}
                      disabled={isActionLoading}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>Kết nạp Thành viên</span>
                    </button>
                  </div>

                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendWelcomeEmail}
                      onChange={e => setSendWelcomeEmail(e.target.checked)}
                      className="rounded border-slate-600 bg-slate-800 text-emerald-500"
                    />
                    <span>Tự động gửi email chúc mừng kèm link thiết lập mật khẩu Portal (hiệu lực 72 giờ)</span>
                  </label>
                </div>
              )}

              {generatedInviteLink && (
                <div className="rounded-xl bg-slate-900/90 border border-emerald-500/30 p-3 space-y-1.5">
                  <div className="text-[11px] font-semibold text-emerald-300">
                    Liên kết kích hoạt tài khoản Portal (72 giờ — có thể gửi trực tiếp nếu cần):
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-[11px] text-slate-300 truncate">{generatedInviteLink}</code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedInviteLink);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold shrink-0"
                    >
                      {copiedLink ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedLink ? 'Đã chép' : 'Sao chép'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Email Delivery History */}
            {Array.isArray(selectedApp.emailHistory) && selectedApp.emailHistory.length > 0 && (
              <div className="rounded-2xl bg-slate-800/40 border border-slate-800 p-3.5 space-y-2 text-xs">
                <div className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-sky-400" />
                  <span>Lịch sử email đã phát hành ({selectedApp.emailHistory.length})</span>
                </div>
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {selectedApp.emailHistory.map((log, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 text-[11px] bg-slate-900/70 rounded-lg px-2.5 py-1.5 border border-slate-800"
                    >
                      <span className="text-slate-300 truncate">{log.note || log.type}</span>
                      <span className="text-slate-500 font-mono shrink-0">
                        {new Date(log.sentAt).toLocaleString('vi-VN')} ·{' '}
                        {log.deliveryMethod === 'smtp' ? 'SMTP' : 'Outbox'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reject / Delete Inline Confirmations */}
            {showRejectConfirm && (
              <div className="rounded-2xl bg-rose-950/40 border border-rose-500/40 p-4 space-y-3 text-xs">
                <div className="font-bold text-rose-300">Xác nhận đánh dấu hồ sơ Chưa phù hợp?</div>
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendRejectEmail}
                    onChange={e => setSendRejectEmail(e.target.checked)}
                    className="rounded border-slate-600 bg-slate-800 text-rose-500"
                  />
                  <span>Gửi email cảm ơn lịch sự đến {selectedApp.email}</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmReject}
                    disabled={isActionLoading}
                    className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold disabled:opacity-50"
                  >
                    Xác nhận từ chối
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRejectConfirm(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}

            {showDeleteConfirm && (
              <div className="rounded-2xl bg-rose-950/40 border border-rose-500/40 p-4 space-y-3 text-xs">
                <div className="font-bold text-rose-300">
                  Xóa vĩnh viễn hồ sơ {selectedApp.id} khỏi hệ thống?
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={isActionLoading}
                    className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold disabled:opacity-50"
                  >
                    Xóa hồ sơ
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}

            {/* Footer Controls */}
            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                {selectedApp.status !== 'approved' && selectedApp.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setShowRejectConfirm(true);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 font-semibold"
                  >
                    Đánh dấu chưa phù hợp
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowRejectConfirm(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa đơn</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
