import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');

  if (!userId) return NextResponse.json({ error: 'User ID is required' }, { status: 400 });

  try {
    const storeMembers = await prisma.storeMember.findMany({
      where: { user_id: userId },
      include: { store: true }
    });

    return NextResponse.json(storeMembers.map(sm => sm.store));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId, storeName } = await req.json();

    if (!userId || !storeName) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const slugBase = storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const slug = `${slugBase}-${Math.floor(Math.random() * 10000)}`;

    const result = await prisma.$transaction(async (tx) => {
      const store = await tx.store.create({
        data: { name: storeName, slug: slug }
      });

      await tx.storeMember.create({
        data: {
          user_id: userId,
          store_id: store.id
        }
      });

      return store;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
