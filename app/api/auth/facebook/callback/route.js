import { supabase } from '../../../../../lib/supabase';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');
    const error_description = searchParams.get('error_description');

    // Handle Facebook OAuth errors
    if (error) {
      console.error('Facebook OAuth error:', error, error_description);
      return Response.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent(error_description || 'Facebook authentication failed')}`
      );
    }

    if (!code) {
      return Response.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent('No authorization code received')}`
      );
    }

    // Exchange code for access token
    const tokenResponse = await fetch('https://graph.facebook.com/v18.0/oauth/access_token?' + new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
      client_secret: process.env.FACEBOOK_APP_SECRET,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/facebook/callback`,
      code: code
    }));

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json();
      console.error('Token exchange error:', errorData);
      return Response.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent('Failed to authenticate with Facebook')}`
      );
    }

    const tokenData = await tokenResponse.json();

    // Get user data from Facebook
    const userResponse = await fetch('https://graph.facebook.com/v18.0/me?fields=id,name,email,picture', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    if (!userResponse.ok) {
      const errorData = await userResponse.json();
      console.error('User data error:', errorData);
      return Response.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent('Failed to get user data from Facebook')}`
      );
    }

    const userData = await userResponse.json();
    
    if (!userData.email) {
      return Response.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent('Email address is required. Please allow email permission.')}`
      );
    }

    try {
      // Store or update user data in login_users table
      const { data: existingUser, error: checkError } = await supabase
        .from('login_users')
        .select('*')
        .eq('provider', 'facebook')
        .eq('provider_user_id', userData.id)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        throw checkError;
      }

      let user;
      if (!existingUser) {
        // Insert new user
        const { data: newUser, error: insertError } = await supabase
          .from('login_users')
          .insert([
            {
              provider: 'facebook',
              provider_user_id: userData.id,
              email: userData.email,
              username: userData.email?.split('@')[0] || `fb_${userData.id}`,
              full_name: userData.name,
              avatar_url: userData.picture?.data?.url,
              provider_raw_data: userData,
              access_token: tokenData.access_token,
            },
          ])
          .select()
          .single();

        if (insertError) throw insertError;
        user = newUser;
      } else {
        // Update existing user
        const { data: updatedUser, error: updateError } = await supabase
          .from('login_users')
          .update({
            email: userData.email,
            full_name: userData.name,
            avatar_url: userData.picture?.data?.url,
            provider_raw_data: userData,
            access_token: tokenData.access_token,
            updated_at: new Date().toISOString(),
          })
          .eq('provider', 'facebook')
          .eq('provider_user_id', userData.id)
          .select()
          .single();

        if (updateError) throw updateError;
        user = updatedUser;
      }

      // Create session data
      const session = {
        provider: 'facebook',
        access_token: tokenData.access_token,
        user: {
          id: user.id,
          email: user.email,
          name: user.full_name,
          avatar_url: user.avatar_url,
        },
      };

      // Create the redirect URL with session cookie
      const redirectUrl = new URL(state || '/', process.env.NEXT_PUBLIC_APP_URL);
      
      // Return redirect with session cookie
      return new Response(null, {
        status: 302,
        headers: {
          'Location': redirectUrl.toString(),
          'Set-Cookie': `session=${btoa(JSON.stringify(session))}; Path=/; HttpOnly; SameSite=Lax`,
        },
      });

    } catch (dbError) {
      console.error('Database error:', dbError);
      return Response.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent('Failed to create or update user account')}`
      );
    }

  } catch (error) {
    console.error('Facebook callback error:', error);
    return Response.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent(error.message || 'Authentication failed')}`
    );
  }
}