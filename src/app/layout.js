"use client";
import { SessionProvider } from 'next-auth/react';
import './globals.css'; // if you have Tailwind/globals here

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* 👇 Provide session context to your app */}
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
