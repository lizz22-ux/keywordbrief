import { Building2, LogOut, Menu, Search } from 'lucide-react';
import { useState } from 'react';

type MobileHeaderProps = {
  email: string | null;
  companyDomain: string | null;
  onSignOut: () => void;
};

export function MobileHeader({ email, companyDomain, onSignOut }: MobileHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <header className="lg:hidden sticky top-0 z-50 bg-sidebar border-b border-sidebar-border px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-primary truncate">뉴스 키워드 검색</h1>
            {companyDomain && (
              <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 truncate">
                <Building2 className="w-3 h-3 shrink-0" />@{companyDomain}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 hover:bg-sidebar-accent rounded-md transition-colors shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {isMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setIsMenuOpen(false)}>
          <div
            className="absolute right-0 top-0 bottom-0 w-64 bg-sidebar p-4 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="mt-8 flex-1">
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-md bg-primary text-primary-foreground"
                  >
                    <Search className="w-5 h-5" />
                    <span>검색</span>
                  </button>
                </li>
              </ul>
            </nav>
            <p className="text-xs text-muted-foreground truncate mb-2">{email}</p>
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                void onSignOut();
              }}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-md border border-border text-sm"
            >
              <LogOut className="w-4 h-4" />
              로그아웃
            </button>
          </div>
        </div>
      )}
    </>
  );
}
