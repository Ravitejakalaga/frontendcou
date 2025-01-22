import { supabase } from '../../../../lib/supabase';

export async function GET(request) {
  try {
    // Get the path from URL if present
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path');

    // Build the Facebook OAuth URL
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/facebook/callback`;
    const facebookAuthUrl = new URL('https://www.facebook.com/v18.0/dialog/oauth');
    facebookAuthUrl.searchParams.append('client_id', process.env.NEXT_PUBLIC_FACEBOOK_APP_ID);
    facebookAuthUrl.searchParams.append('redirect_uri', redirectUri);
    facebookAuthUrl.searchParams.append('scope', 'email,public_profile');
    facebookAuthUrl.searchParams.append('response_type', 'code');
    if (path) {
      facebookAuthUrl.searchParams.append('state', path);
    }

    // Redirect to Facebook login
    return Response.redirect(facebookAuthUrl.toString());
  } catch (error) {
    console.error('Facebook auth error:', error);
    return Response.redirect('/?error=Failed to initialize Facebook login');
  }
}

export async function POST(request) {
  try {
    const { code } = await request.json();

    if (!code) {
      throw new Error('No code provided');
    }

    // Exchange code for access token
    const tokenResponse = await fetch('https://graph.facebook.com/v18.0/oauth/access_token?' + new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
      client_secret: process.env.FACEBOOK_APP_SECRET,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/facebook/callback`,
      code: code
    }));

    if (!tokenResponse.ok) {
      throw new Error('Failed to exchange code for access token');
    }

    const tokenData = await tokenResponse.json();

    // Get user data from Facebook
    const userResponse = await fetch('https://graph.facebook.com/me?fields=id,name,email,picture', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    if (!userResponse.ok) {
      throw new Error('Failed to fetch user data');
    }

    const userData = await userResponse.json();

    return new Response(JSON.stringify({ 
      success: true,
      userData,
      accessToken: tokenData.access_token
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Facebook auth error:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      details: 'Failed to authenticate with Facebook',
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
} 