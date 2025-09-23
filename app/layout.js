import { Inter } from "next/font/google";
import "./styles/globals.css";
import { OnboardingProvider } from "../context/OnboardingContext";
import { Poppins } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "CloudOU - Onboarding",
  description: "Student and Instructor Onboarding",
  viewport:
    "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={poppins.className}>
      <body className={inter.className} suppressHydrationWarning>
        <OnboardingProvider>
          <div id="app-root" suppressHydrationWarning>
            {children}
          </div>
        </OnboardingProvider>
        {/* Move Facebook script to a client component or load it conditionally */}
        {typeof window !== "undefined" && (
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
                  FB.AppEvents.logPageView();
                };

                (function(d, s, id){
                  var js, fjs = d.getElementsByTagName(s)[0];
                  if (d.getElementById(id)) return;
                  js = d.createElement(s); js.id = id;
                  js.src = "https://connect.facebook.net/en_US/sdk.js";
                  fjs.parentNode.insertBefore(js, fjs);
                }(document, 'script', 'facebook-jssdk'));
              `,
            }}
          />
        )}
      </body>
    </html>
  );
}
