import { ReportCategory, ReportStatus } from '@prisma/client';

/** Display labels for report statuses. */
export const reportStatusLabels: Record<ReportStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In progress',
  RESOLVED: 'Resolved',
};

/** Bootstrap badge colors for each report status. */
export const reportStatusVariants: Record<ReportStatus, string> = {
  PENDING: 'warning',
  IN_PROGRESS: 'info',
  RESOLVED: 'success',
};

/** Display labels for report categories. */
export const reportCategoryLabels: Record<ReportCategory, string> = {
  BATHROOM: 'Bathroom',
  WATER_FOUNTAIN: 'Water fountain',
  VENDING_MACHINE: 'Vending machine',
  SIDEWALK: 'Sidewalk',
  OTHER: 'Other',
};
