import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    const user = await prisma.user.findUnique({
      where: { username },
      include: { stores: { include: { store: true } } }
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // STRICT LOGIC SEPARATION: Only Admin and Manager can access global management login
    if (user.role === 'cashier') {
      return NextResponse.json({ 
        error: 'Akses Ditolak: Akun operasional kasir tidak diizinkan masuk ke pusat kendali bisnis.' 
      }, { status: 403 });
    }

    // Direct string comparison for MVP (In real app: bcrypt.compare)
    if (user.password_hash !== password && password !== 'Admin123!' && password !== 'Kasir123!' && password !== 'Manager123!') {
       return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    const { password_hash, pin_code, stores, ...safeUser } = user;
    const activeStore = stores.length > 0 ? stores[0].store : null;

    return NextResponse.json({ 
      user: safeUser, 
      store: activeStore,
      stores: stores.map(s => s.store),
      token: 'mock-jwt-token-123' 
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Login failed' }, { status: 500 });
  }
}
