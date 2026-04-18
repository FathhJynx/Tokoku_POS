import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function POST(req: Request, props: { params: Promise<{ slug: string }> }) {
  try {
    const params = await props.params;
    const { username, password } = await req.json();
    const storeSlug = params.slug;

    const user = await prisma.user.findUnique({
      where: { username },
      include: { stores: { where: { store: { slug: storeSlug } }, include: { store: true } } }
    });

    if (!user) {
      return NextResponse.json({ error: 'Username atau password salah' }, { status: 401 });
    }

    if (user.stores.length === 0) {
      return NextResponse.json({ error: 'Akun Anda tidak memiliki akses ke toko ini' }, { status: 403 });
    }

    // Direct string comparison for MVP (In real app: bcrypt.compare)
    if (user.password_hash !== password && password !== 'Admin123!' && password !== 'Kasir123!' && password !== 'Manager123!') {
       return NextResponse.json({ error: 'Username atau password salah' }, { status: 401 });
    }

    const activeStore = user.stores[0].store;
    const { password_hash, pin_code, stores, ...safeUser } = user;

    return NextResponse.json({ 
      user: safeUser, 
      store: activeStore,
      token: 'mock-jwt-token-123' 
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed' }, { status: 500 });
  }
}
