'use server';

import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { ReportCategory, ReportStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { auth } from './auth';
import { prisma } from './prisma';

const PHOTO_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export type CreateReportResult = { id?: number; error?: string };

/**
 * Creates a maintenance report owned by the signed-in user.
 * Reads title, location, category, description and an optional photo from the form data.
 * @param formData the submitted form fields.
 */
export async function createReport(formData: FormData): Promise<CreateReportResult> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return { error: 'You must be signed in to submit a report.' };
  }

  const title = String(formData.get('title') ?? '').trim();
  const location = String(formData.get('location') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const category = String(formData.get('category') ?? '');
  const photo = formData.get('photo');

  if (!title || title.length > 100) {
    return { error: 'Title is required and must be 100 characters or fewer.' };
  }
  if (!location || location.length > 200) {
    return { error: 'Location is required and must be 200 characters or fewer.' };
  }
  if (!description || description.length > 1000) {
    return { error: 'Description is required and must be 1000 characters or fewer.' };
  }
  if (!(Object.values(ReportCategory) as string[]).includes(category)) {
    return { error: 'Please choose a category.' };
  }

  let photoUrl: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    const extension = PHOTO_EXTENSIONS[photo.type];
    if (!extension) {
      return { error: 'Photo must be a JPEG, PNG, WebP or GIF image.' };
    }
    if (photo.size > MAX_PHOTO_BYTES) {
      return { error: 'Photo must be 5 MB or smaller.' };
    }
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    const filename = `${randomUUID()}.${extension}`;
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), Buffer.from(await photo.arrayBuffer()));
    photoUrl = `/uploads/${filename}`;
  }

  const report = await prisma.maintenanceReport.create({
    data: {
      title,
      location,
      description,
      category: category as ReportCategory,
      owner: email,
      photoUrl,
    },
  });
  revalidatePath('/list');
  return { id: report.id };
}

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
