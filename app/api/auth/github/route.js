import { nanoid } from 'nanoid';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path');

    // Check environment variables
    const envCheck = {
      hasClientId: !!process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
      hasSecret: !!process.env.GITHUB_CLIENT_SECRET,
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      clientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
    };
    console.log('Environment check:', envCheck);

    if (!process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID) {
      throw new Error('GitHub Client ID is not configured');
    }

    // Generate state
    const state = nanoid(6);

    // Build callback URL
    const callbackUrl = new URL('/api/auth/github/callback', process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000');
    
    // Store the intended redirect path in state
    const stateData = {
      nonce: state,
      path: path ? `/onboarding/${path}` : '/'
    };
    
    // Build GitHub auth URL
    const githubAuthUrl = new URL('https://github.com/login/oauth/authorize');
    githubAuthUrl.searchParams.append('client_id', process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID);
    githubAuthUrl.searchParams.append('redirect_uri', callbackUrl.toString());
    githubAuthUrl.searchParams.append('scope', 'read:user user:email');
    githubAuthUrl.searchParams.append('state', btoa(JSON.stringify(stateData)));

    console.log('Auth flow:', {
      redirectUri: callbackUrl.toString(),
      state: stateData,
      hasAuthUrl: !!githubAuthUrl.toString(),
    });

    // Redirect to GitHub
    return new Response(null, {
      status: 302,
      headers: {
        'Location': githubAuthUrl.toString(),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('GitHub auth error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  }
} 