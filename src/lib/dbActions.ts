'use server';

import { compare, hash } from 'bcrypt';
import { prisma } from './prisma';
import { auth } from '@/lib/auth';

/**
 * Creates a new user in the database
 * @param credentials, an object containing email and password
 */
export async function createUser(credentials: { email: string; password: string }) {
  const password = await hash(credentials.password, 10);

  await prisma.user.create({
    data: {
      email: credentials.email,
      password,
    },
  });
}

/**
 * Changes the password of an existing user in the database
 * Verifies the current password before updating it
 */
export async function changePassword(credentials: {
  email: string;
  oldpassword: string;
  password: string;
}) {
  const session = await auth();

  if (!session?.user?.email || session.user.email !== credentials.email) {
    throw new Error('Unauthorized');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const isValidPassword = await compare(credentials.oldpassword, user.password);

  if (!isValidPassword) {
    throw new Error('Current password is incorrect');
  }

  const password = await hash(credentials.password, 10);

  await prisma.user.update({
    where: { email: session.user.email },
    data: {
      password,
    },
  });
}
