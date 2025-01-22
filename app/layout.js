import { Inter } from 'next/font/google'
import './styles/globals.css'
import { OnboardingProvider } from '../context/OnboardingContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'CloudOU - Onboarding',
  description: 'Student and Instructor Onboarding',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <OnboardingProvider>
          <div suppressHydrationWarning>
            {children}
          </div>
          <script
            dangerouslySetInnerHTML={{
              __html: `
                window.fbAsyncInit = function() {
                  FB.init({
                    appId: '${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}',
                    cookie: true,
                    xfbml: true,
                    version: 'v18.0'
                  });
                  
                  // Only check login status if on HTTPS
                  if (window.location.protocol === 'https:') {
                    FB.getLoginStatus(function(response) {
                      if (response.status === 'connected') {
                        FB.AppEvents.logPageView();
                      }
                    });
                  } else {
                    console.warn('Facebook login status check requires HTTPS');
                    // Still log page view even without login status
                    FB.AppEvents.logPageView();
                  }
                };

                (function(d, s, id){
                  var js, fjs = d.getElementsByTagName(s)[0];
                  if (d.getElementById(id)) return;
                  js = d.createElement(s); js.id = id;
                  js.src = "https://connect.facebook.net/en_US/sdk.js";
                  fjs.parentNode.insertBefore(js, fjs);
                }(document, 'script', 'facebook-jssdk'));
              `
            }}
          />
        </OnboardingProvider>
      </body>
    </html>
  )
} 