import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';

export async function GET(req: Request) {
  try {
    const { schoolId } = await requireAdmin();
    const url = new URL(req.url);
    const classId = url.searchParams.get('classId');
    const termId = url.searchParams.get('termId');

    if (!classId || !termId) return NextResponse.json([]);

    const results = await db.result.findMany({
      where: { 
        schoolId, 
        classId, 
        termId, 
        status: 'DRAFT' 
      },
      include: { 
        scores: true 
      },
    });
    
    return NextResponse.json(results);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
}