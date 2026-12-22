import './globals.css';
import './motion.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Sales Agent',
  description: 'AI Sales Agent & Customer 360 Capstone',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
