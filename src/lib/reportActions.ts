'use server';

import { ReportStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { auth } from './auth';
import { prisma } from './prisma';

/**
 * Adds the report to the signed-in user's favorites, or removes it if it is already there.
 * Returns the new favorited state.
 * @param reportId the id of the report to favorite or unfavorite.
 */
export async function toggleFavorite(reportId: number): Promise<{ favorited: boolean }> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    throw new Error('You must be signed in to favorite a report.');
  }
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) {
    throw new Error('No account found for this session.');
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_reportId: { userId: user.id, reportId } },
  });
  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    revalidatePath('/favorites');
    revalidatePath(`/report/${reportId}`);
    return { favorited: false };
  }

  await prisma.favorite.create({ data: { userId: user.id, reportId } });
  revalidatePath('/favorites');
  revalidatePath(`/report/${reportId}`);
  return { favorited: true };
}

/**
 * Changes a report's status. Only administrators may do this.
 * @param reportId the id of the report to update.
 * @param status the new status.
 */
export async function updateReportStatus(reportId: number, status: ReportStatus): Promise<void> {
  const session = await auth();
  if (!session?.user) {
    throw new Error('You must be signed in.');
  }
  if (session.user.role !== 'ADMIN') {
    throw new Error('Only administrators can change a report’s status.');
  }
  if (!Object.values(ReportStatus).includes(status)) {
    throw new Error('Invalid status.');
  }
  await prisma.maintenanceReport.update({
    where: { id: reportId },
    data: { status },
  });
  revalidatePath(`/report/${reportId}`);
  revalidatePath('/list');
  revalidatePath('/favorites');
}
