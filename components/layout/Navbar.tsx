'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
  { href: '/hiragana',   label: 'Hiragana',   kana: 'あ' },
  { href: '/katakana',   label: 'Katakana',   kana: 'ア' },
  { href: '/drawing',    label: 'Drawing',    kana: '書' },
  { href: '/vocabulary', label: 'Kosakata',   kana: '語' },
  { href: '/kanji',      label: 'Kanji',      kana: '漢' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="flex items-center gap-2 font-bold text-indigo-600 text-lg">
          <span className="text-2xl">日</span>
          <span>Learn Japanese</span>
        </Link>

        <div className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, kana }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'
                }`}
              >
                <span className="text-base">{kana}</span>
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
