import { NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const API_BASE = `${API_URL}/api/v1`;

export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (!code) {
      return NextResponse.redirect(`${request.nextUrl.origin}/?error=NoCodeProvided`);
    }

    console.log('Making request to backend:', `${API_BASE}/auth/google/callback`);
    console.log('Request body:', {
      code,
      redirect_uri: `${request.nextUrl.origin}/api/auth/callback/google`
    });

    // Make the request to the backend directly
    const response = await fetch(`${API_BASE}/auth/google/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        code,
        redirect_uri: `${request.nextUrl.origin}/api/auth/callback/google`
      })
    });

    const data = await response.json();
    console.log('Backend response:', data);
    
    if (!response.ok) {
      const errorMessage = data.detail || data.message || 'Authentication failed';
      console.error('Backend error:', errorMessage);
      throw new Error(errorMessage);
    }

    if (data.access_token) {
      // Pass the token as a query parameter to be handled client-side
      const redirectUrl = new URL('/dashboard', request.nextUrl.origin);
      redirectUrl.searchParams.set('token', data.access_token);
      if (data.user) {
        redirectUrl.searchParams.set('user', JSON.stringify(data.user));
      }
      return NextResponse.redirect(redirectUrl);
    }
    
    throw new Error('No access token received from backend');
  } catch (error) {
    console.error('Google callback error:', error);
    const errorMessage = error.message || 'Authentication failed';
    const redirectUrl = new URL('/', request.nextUrl.origin);
    redirectUrl.searchParams.set('error', errorMessage);
    return NextResponse.redirect(redirectUrl);
  }
} 