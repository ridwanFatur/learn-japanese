import Link from 'next/link';

const MODULES = [
  {
    href: '/hiragana',
    kana: 'あ',
    title: 'Hiragana',
    description: '46 basic characters for native Japanese words. Includes chart, flashcards, and quiz.',
    color: 'indigo',
  },
  {
    href: '/katakana',
    kana: 'ア',
    title: 'Katakana',
    description: '46 characters for foreign loanwords. Features side-by-side comparison with hiragana and a timed quiz.',
    color: 'violet',
  },
  {
    href: '/drawing',
    kana: '書',
    title: 'Drawing Practice',
    description: 'Freehand writing practice for hiragana and katakana with a guided reference overlay.',
    color: 'rose',
  },
  {
    href: '/vocabulary',
    kana: '語',
    title: 'Kosakata',
    description: 'JLPT N5–N1 vocabulary flashcards and quizzes with Indonesian translations.',
    color: 'emerald',
  },
  {
    href: '/kanji',
    kana: '漢',
    title: 'Kanji',
    description: 'Browse kanji by JLPT level, learn onyomi & kunyomi readings, and test yourself with quizzes.',
    color: 'orange',
  },
];

const colorMap: Record<string, { card: string; kana: string; link: string }> = {
  indigo:  { card: 'hover:border-indigo-300',  kana: 'text-indigo-500',  link: 'bg-indigo-600  hover:bg-indigo-700'  },
  violet:  { card: 'hover:border-violet-300',  kana: 'text-violet-500',  link: 'bg-violet-600  hover:bg-violet-700'  },
  rose:    { card: 'hover:border-rose-300',    kana: 'text-rose-500',    link: 'bg-rose-600    hover:bg-rose-700'    },
  emerald: { card: 'hover:border-emerald-300', kana: 'text-emerald-500', link: 'bg-emerald-600 hover:bg-emerald-700' },
  orange:  { card: 'hover:border-orange-300',  kana: 'text-orange-500',  link: 'bg-orange-600  hover:bg-orange-700'  },
};

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-14">
        <div className="text-6xl mb-4">日本語</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Learn Japanese</h1>
        <p className="text-lg text-gray-500 max-w-lg mx-auto">
          Master hiragana and katakana through charts, flashcards, quizzes, and handwriting practice.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6">
        {MODULES.map(({ href, kana, title, description, color }) => {
          const c = colorMap[color];
          return (
            <div
              key={href}
              className={`bg-white rounded-2xl border-2 border-gray-200 p-6 flex flex-col gap-4 transition-all ${c.card}`}
            >
              <span className={`text-5xl ${c.kana}`}>{kana}</span>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                <p className="mt-1 text-sm text-gray-500 leading-relaxed">{description}</p>
              </div>
              <Link
                href={href}
                className={`mt-auto inline-block text-center px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors ${c.link}`}
              >
                Start Learning
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
