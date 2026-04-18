import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function POST(req: Request) {
  try {
    const { storeName, email, username, password } = await req.json();

    if (!storeName || !email || !username || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }]
      }
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Username or email already exists' }, { status: 409 });
    }

    // Create Store, User, and link them using a Prisma Transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the store
      const slugBase = storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const slug = `${slugBase}-${Math.floor(Math.random() * 10000)}`;

      const store = await tx.store.create({
        data: { name: storeName, slug: slug }
      });

      // 2. Create the user (Admin role for creator)
      const user = await tx.user.create({
        data: {
          username,
          email,
          password_hash: password, // Simple string assignment for mock app
          role: 'manager',
        }
      });

      // 3. Link them in StoreMember
      await tx.storeMember.create({
        data: {
          user_id: user.id,
          store_id: store.id
        }
      });

      return { user, store };
    });

    const { password_hash, pin_code, ...safeUser } = result.user;
    return NextResponse.json({ user: safeUser, store: result.store, message: 'Registration successful' }, { status: 201 });
  } catch (error: any) {
    console.error('[REGISTER_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
}
