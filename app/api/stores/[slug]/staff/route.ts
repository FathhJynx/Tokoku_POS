import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function GET(req: Request, props: { params: Promise<{ slug: string }> }) {
  try {
    const params = await props.params;
    const store = await prisma.store.findUnique({ where: { slug: params.slug }});
    if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 });

    const members = await prisma.storeMember.findMany({
      where: { store_id: store.id },
      include: { user: { select: { id: true, username: true, role: true } } }
    });
    return NextResponse.json(members.map((m: any) => m.user));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request, props: { params: Promise<{ slug: string }> }) {
  try {
    const params = await props.params;
    const { username, password, email } = await req.json();
    const store = await prisma.store.findUnique({ where: { slug: params.slug }});
    if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    const storeId = store.id;

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: { username }
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Username or email already exists' }, { status: 409 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          username,
          email: email || `${username}@tokoku.local`, // Mock email if none provided
          password_hash: password,
          role: 'cashier', // Automatically created as cashier for this store
        }
      });

      await tx.storeMember.create({
        data: {
          user_id: user.id,
          store_id: storeId
        }
      });

      return user;
    });

    const { password_hash, pin_code, ...safeUser } = result;
    return NextResponse.json(safeUser, { status: 201 });
  } catch (error: any) {
    console.error('[ADD_STAFF_ERROR]', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
