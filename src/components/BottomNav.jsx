import { Trophy, Swords, BarChart3, Shield } from 'lucide-react';

const TABS = [
  { key: 'standings', label: 'Standings', icon: Trophy },
  { key: 'matches', label: 'Matches', icon: Swords },
  { key: 'stats', label: 'Stats', icon: BarChart3 },
];

export default function BottomNav({ tab, setTab, isAdmin }) {
  const tabs = isAdmin ? [...TABS, { key: 'admin', label: 'Admin', icon: Shield }] : TABS;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-pub-600 bg-pub-800 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-lg">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium ${
              tab === key ? 'text-baize-400' : 'text-gray-400'
            }`}
          >
            <Icon size={22} />
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
