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
    const { accessToken, userData } = await request.json();

    // Verify the access token with Facebook
    const verifyTokenResponse = await fetch(
      `https://graph.facebook.com/debug_token?input_token=${accessToken}&access_token=${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}|${process.env.FACEBOOK_APP_SECRET}`
    );
    const verifyTokenData = await verifyTokenResponse.json();

    if (!verifyTokenData.data.is_valid) {
      throw new Error('Invalid Facebook access token');
    }

    // Store or update user data in login_users table
    const { data: existingUser, error: checkError } = await supabase
      .from('login_users')
      .select('*')
      .eq('provider', 'facebook')
      .eq('provider_user_id', userData.id)
      .single();

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 is "not found" error
      console.error('Error checking existing user:', checkError);
    }

    if (!existingUser) {
      // Insert new user
      const { error: insertError } = await supabase
        .from('login_users')
        .insert([
          {
            provider: 'facebook',
            provider_user_id: userData.id,
            email: userData.email,
            username: null,
            full_name: userData.name,
            avatar_url: userData.picture?.data?.url,
            provider_raw_data: userData,
            access_token: accessToken,
          },
        ]);

      if (insertError) {
        console.error('Failed to store user data:', insertError);
      }
    } else {
      // Update existing user
      const { error: updateError } = await supabase
        .from('login_users')
        .update({
          email: userData.email,
          full_name: userData.name,
          avatar_url: userData.picture?.data?.url,
          provider_raw_data: userData,
          access_token: accessToken,
          updated_at: new Date().toISOString(),
        })
        .eq('provider', 'facebook')
        .eq('provider_user_id', userData.id);

      if (updateError) {
        console.error('Failed to update user data:', updateError);
      }
    }

    // Create session data
    const session = {
      provider: 'facebook',
      access_token: accessToken,
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        avatar_url: userData.picture?.data?.url,
      },
    };

    // Return success with session
    return new Response(JSON.stringify({ 
      success: true,
      session
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': `session=${btoa(JSON.stringify(session))}; Path=/; HttpOnly; SameSite=Lax`,
      },
    });
  } catch (error) {
    console.error('Facebook auth error:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      details: 'Failed to authenticate with Facebook',
    }), {
      status: 500,
      headers: { 
        'Content-Type': 'application/json',
      },
    });
  }
} 