import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import Note from '@/lib/models/Note';

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    
    let query = {};
    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } }
        ]
      };
    }
    
    // Sort by newest first
    const notes = await Note.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, count: notes.length, data: notes });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    // Perform simple smart tagging locally before saving
    if (body.type === 'text' && body.content && (!body.tags || body.tags.length === 0)) {
       body.tags = generateSmartTags(body.content);
    }
    
    const note = await Note.create(body);
    return NextResponse.json({ success: true, data: note }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// Very simple client-side local tagging rule-based algorithm
function generateSmartTags(text: string): string[] {
  const keywords = ['react', 'node', 'javascript', 'python', 'algorithm', 'math', 'calculus', 'physics', 'design', 'ui', 'ai', 'machine learning', 'database'];
  const textLower = text.toLowerCase();
  
  const tags: string[] = [];
  
  keywords.forEach(keyword => {
    if (textLower.includes(keyword)) {
      tags.push(keyword.replace(' ', '-'));
    }
  });
  
  if (tags.length === 0) {
    tags.push('general');
  }
  
  return tags;
}
