// Recruitment Campaign Phase Helper (Authoritative Asia/Ho_Chi_Minh timezone)
import type { SiteSettings } from '../types/index.ts';

export type RecruitmentPhase = 'closed' | 'scheduled' | 'open' | 'expired';

export interface RecruitmentPhaseResult {
  phase: RecruitmentPhase;
  todayVN: string;
  startIso?: string;
  deadlineIso?: string;
}

/**
 * Returns YYYY-MM-DD in Asia/Ho_Chi_Minh timezone regardless of host/browser timezone.
 */
export function getVNDateString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return formatter.format(date);
}

/**
 * Computes the 4-state recruitment phase synchronized to Vietnam time (+07:00):
 * - 'closed': recruitmentStatus !== 'open'
 * - 'scheduled': open, but todayVN < recruitmentStartDate
 * - 'expired': open, and todayVN > recruitmentDeadline
 * - 'open': open and within [recruitmentStartDate, recruitmentDeadline]
 */
export function getRecruitmentPhase(
  settings: Partial<Pick<SiteSettings, 'recruitmentStatus' | 'recruitmentStartDate' | 'recruitmentDeadline'>>,
  nowDate: Date = new Date()
): RecruitmentPhaseResult {
  const todayVN = getVNDateString(nowDate);
  const startDate = settings.recruitmentStartDate?.trim() || undefined;
  const deadline = settings.recruitmentDeadline?.trim() || undefined;

  const startIso = startDate ? `${startDate}T00:00:00+07:00` : undefined;
  const deadlineIso = deadline ? `${deadline}T23:59:59+07:00` : undefined;

  if (settings.recruitmentStatus !== 'open') {
    return { phase: 'closed', todayVN, startIso, deadlineIso };
  }

  if (startDate && todayVN < startDate) {
    return { phase: 'scheduled', todayVN, startIso, deadlineIso };
  }

  if (deadline && todayVN > deadline) {
    return { phase: 'expired', todayVN, startIso, deadlineIso };
  }

  return { phase: 'open', todayVN, startIso, deadlineIso };
}

/**
 * Formats YYYY-MM-DD into DD/MM/YYYY for Vietnamese UI display.
 */
export function formatVNDateDisplay(dateStr?: string): string {
  if (!dateStr) return '';
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return dateStr;
  return `${match[3]}/${match[2]}/${match[1]}`;
}
