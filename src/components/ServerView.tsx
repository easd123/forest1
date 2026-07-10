import { useState, useRef, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import { useStore } from '../lib/store';
import { Hash, Volume2, Plus, Settings, Users, Settings as SettingsIcon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { ChatView } from './ChatView';
import { ServerChatView } from './ServerChatView';
import { VoiceChatView } from './VoiceChatView';

export function ServerSidebar() {
  const { activeServerId, activeChannelId, setActiveChannelId } = useStore();
  const server = useLiveQuery(() => activeServerId ? db.servers.get(activeServerId) : undefined, [activeServerId]);
  
  const channels = useLiveQuery(() => {
    if (!activeServerId) return [];
    return db.channels.where('serverId').equals(activeServerId).toArray();
  }, [activeServerId]) || [];

  const textChannels = channels.filter(c => c.type === 'text');
  const voiceChannels = channels.filter(c => c.type === 'voice');

  if (!server) return null;

  const createChannel = async (type: 'text' | 'voice') => {
    const name = prompt(`Enter ${type} channel name:`);
    if (!name || !activeServerId) return;
    
    await db.channels.add({
      id: uuidv4(),
      serverId: activeServerId,
      name: name.toLowerCase().replace(/\\s+/g, '-'),
      type,
      createdAt: Date.now()
    });
  };

  return (
    <div className="flex w-60 flex-col bg-[#2b2d31]">
      {/* Header */}
      <div className="flex h-12 items-center justify-between px-4 shadow-sm cursor-pointer hover:bg-[#35373c] transition-colors">
        <span className="font-bold text-gray-100 truncate">{server.name}</span>
        <SettingsIcon size={16} className="text-gray-400" />
      </div>

      <div className="flex-1 overflow-y-auto p-2 scrollbar-hide">
        {/* Text Channels */}
        <div className="mt-2">
          <div className="flex items-center justify-between px-2 text-xs font-semibold uppercase text-gray-400 hover:text-gray-300">
            <span>Text Channels</span>
            <Plus size={16} className="cursor-pointer" onClick={() => createChannel('text')} />
          </div>
          <div className="mt-1 space-y-0.5">
            {textChannels.map(channel => (
              <button
                key={channel.id}
                onClick={() => {
                  setActiveChannelId(channel.id);
                  if (window.innerWidth < 768) {
                    const { toggleSidebar } = useStore.getState();
                    toggleSidebar();
                  }
                }}
                className={`group flex w-full items-center space-x-2 rounded p-1.5 px-2 hover:bg-[#35373c] ${activeChannelId === channel.id ? 'bg-[#404249] text-white' : 'text-gray-400'}`}
              >
                <Hash size={20} className="text-gray-400" />
                <span className="truncate">{channel.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Voice Channels */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-2 text-xs font-semibold uppercase text-gray-400 hover:text-gray-300">
            <span>Voice Channels</span>
            <Plus size={16} className="cursor-pointer" onClick={() => createChannel('voice')} />
          </div>
          <div className="mt-1 space-y-0.5">
            {voiceChannels.map(channel => (
              <button
                key={channel.id}
                onClick={() => {
                  setActiveChannelId(channel.id);
                  if (window.innerWidth < 768) {
                    const { toggleSidebar } = useStore.getState();
                    toggleSidebar();
                  }
                }}
                className={`group flex w-full items-center space-x-2 rounded p-1.5 px-2 hover:bg-[#35373c] ${activeChannelId === channel.id ? 'bg-[#404249] text-white' : 'text-gray-400'}`}
              >
                <Volume2 size={20} className="text-gray-400" />
                <span className="truncate">{channel.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ServerView() {
  const { activeChannelId } = useStore();
  const channel = useLiveQuery(() => activeChannelId ? db.channels.get(activeChannelId) : undefined, [activeChannelId]);

  return (
    <div className="flex h-full flex-1">
      <ServerSidebar />
      <div className="flex-1 flex flex-col bg-[#313338]">
        {channel ? (
          channel.type === 'text' ? (
            <ServerChatView channel={channel} />
          ) : (
            <VoiceChatView channel={channel} />
          )
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            Select a channel
          </div>
        )}
      </div>
    </div>
  );
}
