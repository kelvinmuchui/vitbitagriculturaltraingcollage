import type { Course } from '../types';

export function getCourseTotalFees(fees: Course['fees']): number {
  return fees.total ?? fees.tuition + fees.labFee + fees.deposit;
}

export function hasCourseFeeTotalMismatch(fees: Course['fees']): boolean {
  return fees.total !== undefined && fees.total !== fees.tuition + fees.labFee + fees.deposit;
}
