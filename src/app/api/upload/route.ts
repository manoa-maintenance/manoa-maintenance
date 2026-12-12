import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function POST(request: Request): Promise<NextResponse> {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.json(
      { error: 'You must be signed in to upload a photo.' },
      { status: 401 },
    );
  }

  try {
    const body = (await request.json()) as HandleUploadBody;

    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/gif',
        ],
        maximumSizeInBytes: 5 * 1024 * 1024,
        addRandomSuffix: true,
      }),
      onUploadCompleted: async () => {
        // The report will save the uploaded photo URL.
      },
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('Photo upload failed:', error);

    return NextResponse.json(
      { error: 'Unable to upload photo.' },
      { status: 400 },
    );
  }
}
