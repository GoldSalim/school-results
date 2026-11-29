import { v2 as cloudinary } from 'cloudinary';
import { NextResponse } from 'next/server';
import { requireStudent } from '@/lib/rbac';
import { db } from '@/lib/db';

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  const { student } = await requireStudent();
  const formData = await req.formData();
  const file = formData.get('file') as File;
  
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Upload to Cloudinary
  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream({ folder: 'student_profiles' }, (error, result) => {
      if (error) reject(error);
      resolve(result);
    }).end(buffer);
  });

  // Save URL to DB
  await db.student.update({
    where: { id: student.id },
    data: { imageUrl: (result as any).secure_url }
  });

  return NextResponse.json({ url: (result as any).secure_url });
}