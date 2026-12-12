'use server';

import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { ReportCategory, ReportStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { auth } from './auth';
import { prisma } from './prisma';
import { campusLocations } from './campusLocations';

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
  const building = String(formData.get('building') ?? '').trim();
  const campusLocation = campusLocations.find(
    (item) => item.name === building,
  );
  const description = String(formData.get('description') ?? '').trim();
  const category = String(formData.get('category') ?? '');
  const photo = formData.get('photo');

  if (!title || title.length > 100) {
    return { error: 'Title is required and must be 100 characters or fewer.' };
  }
  if (!location || `${building}, ${location}`.length > 200) {
    return { error: 'Location is required and must be 200 characters or fewer, including the building name.' };
  }
  if (!description || description.length > 1000) {
    return { error: 'Description is required and must be 1000 characters or fewer.' };
  }
  if (!(Object.values(ReportCategory) as string[]).includes(category)) {
    return { error: 'Please choose a category.' };
  }
  if (!campusLocation) {
    return { error: 'Please select a valid campus building.' };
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
      location: `${building}, ${location}`,
      latitude: campusLocation.latitude,
      longitude: campusLocation.longitude,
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
    revalidatePath('/dashboard');
    revalidatePath(`/report/${reportId}`);
    return { favorited: false };
  }

  await prisma.favorite.create({ data: { userId: user.id, reportId } });
  revalidatePath('/dashboard');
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
  revalidatePath('/dashboard');
}

const MAX_COMMENT_LENGTH = 500;

/**
 * Adds an anonymous comment from the signed-in user to a report.
 * @param reportId the report being commented on.
 * @param body the comment text.
 */
export async function addComment(reportId: number, body: string): Promise<{ error?: string }> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return { error: 'You must be signed in to comment.' };
  }
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) {
    return { error: 'No account found for this session.' };
  }

  const text = body.trim();
  if (!text || text.length > MAX_COMMENT_LENGTH) {
    return { error: `Comments must be 1 to ${MAX_COMMENT_LENGTH} characters.` };
  }

  const report = await prisma.maintenanceReport.findUnique({ where: { id: reportId }, select: { id: true } });
  if (!report) {
    return { error: 'This report no longer exists.' };
  }

  await prisma.comment.create({ data: { reportId, userId: user.id, body: text } });
  revalidatePath(`/report/${reportId}`);
  return {};
}

/**
 * Deletes a comment. Allowed for the comment's author and for administrators.
 * @param commentId the comment to delete.
 */
export async function deleteComment(commentId: number): Promise<{ error?: string }> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return { error: 'You must be signed in to delete a comment.' };
  }
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { reportId: true, user: { select: { email: true } } },
  });
  if (!comment) {
    return { error: 'This comment has already been deleted.' };
  }

  const isAdmin = session?.user?.role === 'ADMIN';
  const isAuthor = comment.user.email === email;
  if (!isAuthor && !isAdmin) {
    return { error: 'You can only delete your own comments.' };
  }

  await prisma.comment.delete({ where: { id: commentId } });
  revalidatePath(`/report/${comment.reportId}`);
  return {};
}

/**
 * Permanently deletes a report.
 * Only administrators may delete reports.
 */
export async function deleteReport(reportId: number): Promise<void> {
  const session = await auth();

  if (!session?.user || session.user.role !== 'ADMIN') {
    throw new Error('Only administrators can delete reports.');
  }

  if (!Number.isInteger(reportId) || reportId < 1) {
    throw new Error('Invalid report ID.');
  }

  await prisma.maintenanceReport.delete({
    where: { id: reportId },
  });

  revalidatePath('/list');
  revalidatePath('/favorites');
}

/**
 * Allows a signed-in user to report a maintenance report as spam.
 * A user can only report each maintenance report once.
 */
export async function reportSpam(reportId: number): Promise<void> {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    throw new Error('You must be signed in to report spam.');
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    throw new Error('Account not found.');
  }

  await prisma.spamReport.upsert({
    where: {
      userId_reportId: {
        userId: user.id,
        reportId,
      },
    },
    update: {},
    create: {
      userId: user.id,
      reportId,
    },
  });

  revalidatePath(`/report/${reportId}`);
}
