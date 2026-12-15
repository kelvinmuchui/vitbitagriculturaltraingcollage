import type { Course } from '../types';

export function getCourseTotalFees(fees: Course['fees']): number {
  return fees.total ?? fees.tuition + fees.labFee + fees.deposit;
}

export function formatCourseTotalFee(fees: Course['fees']): string {
  return `KSh ${getCourseTotalFees(fees).toLocaleString('en-KE')}`;
}

export function getCourseFirstPeriodFee(schedule: Course['schedule']): number | undefined {
  const firstPeriod = /(?:term|semester|sem)\s*1\s*:\s*(?:ksh\s*)?([\d,]+)/i.exec(schedule);
  const hasSecondPeriod = /(?:term|semester|sem)\s*2\s*:/i.test(schedule);
  if (!firstPeriod || !hasSecondPeriod) return undefined;

  const amount = Number(firstPeriod[1].replace(/,/g, ''));
  return Number.isFinite(amount) ? amount : undefined;
}

export function hasCourseFeeTotalMismatch(fees: Course['fees']): boolean {
  return fees.total !== undefined && fees.total !== fees.tuition + fees.labFee + fees.deposit;
}
