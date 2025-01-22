import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    // Get code and state from URL
    const searchParams = new URL(request.url).searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (!code) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/?error=No code received from GitHub`);
    }

    // Exchange code for access token
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        client_id: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/github/callback`
      })
    });

    const tokenData = await tokenResponse.json();
    
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent(tokenData.error_description || 'Failed to get access token')}`);
    }

    // Get user data from GitHub
    const userResponse = await fetch('https://api.github.com/user', {
      headers: {
        'Authorization': `token ${tokenData.access_token}`,
        'Accept': 'application/json'
      }
    });

    if (!userResponse.ok) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/?error=Failed to get user data`);
    }

    const githubUser = await userResponse.json();

    // Get user's email from GitHub
    const emailsResponse = await fetch('https://api.github.com/user/emails', {
      headers: {
        'Authorization': `token ${tokenData.access_token}`,
        'Accept': 'application/json'
      }
    });

    if (!emailsResponse.ok) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/?error=Failed to get user email`);
    }

    const emails = await emailsResponse.json();
    const primaryEmail = emails.find(email => email.primary)?.email || emails[0]?.email;

    if (!primaryEmail) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/?error=No email found`);
    }

    // Send user data to backend
    const backendResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/github/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        code,
        userData: {
          provider_user_id: githubUser.id.toString(),
          username: githubUser.login,
          full_name: githubUser.name,
          email: primaryEmail,
          avatar_url: githubUser.avatar_url,
          provider_raw_data: githubUser
        }
      })
    });

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text();
      console.error('Backend error response:', errorText);
      
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.detail) {
          return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent(errorJson.detail)}`);
        }
      } catch (e) {
        // If not JSON, use the text directly
      }
      
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent('Failed to store user data')}`);
    }

    // Get the stored redirect path from state
    let redirectPath = '/dashboard';

    // Create response with redirect
    const response = NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/auth-callback?redirect=${encodeURIComponent(redirectPath)}`);
    
    // Copy cookies from backend response
    const setCookieHeader = backendResponse.headers.get('Set-Cookie');
    if (setCookieHeader) {
      response.headers.set('Set-Cookie', setCookieHeader);
    }

    return response;
  } catch (error) {
    console.error('Error in GitHub callback:', error);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent(error.message || 'Authentication failed')}`);
  }
} 