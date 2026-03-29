import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import Note from '@/lib/models/Note';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await dbConnect();
    const note = await Note.findById(id);
    
    if (!note) {
      return NextResponse.json({ success: false, error: 'Note not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: note }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await dbConnect();
    const deletedNote = await Note.deleteOne({ _id: id });
    
    if (!deletedNote) {
      return NextResponse.json({ success: false, error: 'Note not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: {} }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
