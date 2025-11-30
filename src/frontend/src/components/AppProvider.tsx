import type { ReactNode } from "react";
import { Helmet } from "react-helmet";

interface Props {
  children: ReactNode;
}

/**
 * A provider wrapping the whole app.
 *
 * You can add multiple providers here by nesting them,
 * and they will all be applied to the app.
 *
 * Note: ThemeProvider is already included in AppWrapper.tsx and does not need to be added here.
 */
export const AppProvider = ({ children }: Props) => {
  return (
    <>
      <Helmet>
        <title>Travel Buddy - Your Ultimate Travel Companion</title>
        <meta name="description" content="Discover amazing destinations, book unforgettable trips, and explore the world with Travel Buddy. Your journey starts here." />
        <meta property="og:title" content="Travel Buddy - Your Ultimate Travel Companion" />
        <meta property="og:description" content="Discover amazing destinations, book unforgettable trips, and explore the world with Travel Buddy." />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Travel Buddy - Your Ultimate Travel Companion" />
        <meta name="twitter:description" content="Discover amazing destinations, book unforgettable trips, and explore the world with Travel Buddy." />
      </Helmet>
      {children}
    </>
  );
};
