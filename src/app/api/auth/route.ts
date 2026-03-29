import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { passkey } = await request.json();
    
    // Hardcoded passkey for MVP
    if (passkey === 'root' || passkey === 'admin' || passkey === 'hacktheplanet') {
      const response = NextResponse.json({ success: true, message: 'Access Granted' }, { status: 200 });
      // Set an authentication cookie for 24 hours
      response.cookies.set('dark_notes_auth', 'authenticated', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24, // 24 hours
        path: '/',
      });
      return response;
    }
    
    return NextResponse.json({ success: false, error: 'Access Denied: Invalid Passkey' }, { status: 401 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
