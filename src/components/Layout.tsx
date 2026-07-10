import { Sidebar } from './Sidebar';
import { InnerSidebar } from './InnerSidebar';
import { FriendsView } from './FriendsView';
import { ChatView } from './ChatView';
import { ServerView } from './ServerView';
import { SettingsModal } from './SettingsModal';
import { CreateServerModal } from './CreateServerModal';
import { useStore } from '../lib/store';
import { Menu } from 'lucide-react';

export function Layout() {
  const { activeServerId, activeDmUserId, isSidebarOpen, toggleSidebar, language } = useStore();

  return (
    <>
      <div 
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        className="flex h-screen w-full overflow-hidden bg-[#1e1f22] font-sans text-gray-100 selection:bg-indigo-500/30"
      >
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={toggleSidebar}
          />
        )}

        {/* Sidebars */}
        <div className={`fixed inset-y-0 z-50 flex transform transition-transform duration-300 md:relative md:transform-none ${isSidebarOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full md:translate-x-0' : '-translate-x-full md:translate-x-0')}`}>
          <Sidebar />
          {activeServerId === null && <InnerSidebar />}
        </div>

        {/* Main Content */}
        <main className="flex-1 min-w-0 flex flex-col relative">
          {/* Mobile Header */}
          <div className="flex items-center p-3 border-b border-[#2b2d31] bg-[#313338] md:hidden">
            <button onClick={toggleSidebar} className="text-gray-400 hover:text-gray-200">
              <Menu size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {activeServerId === null ? (
              activeDmUserId === null ? <FriendsView /> : <ChatView />
            ) : (
              <ServerView />
            )}
          </div>
        </main>
      </div>
      <SettingsModal />
      <CreateServerModal />
    </>
  );
}
