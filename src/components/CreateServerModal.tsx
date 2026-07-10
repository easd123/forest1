import React from "react";
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../lib/store';
import { db } from '../lib/db';
import { v4 as uuidv4 } from 'uuid';
import { X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

export function CreateServerModal() {
  const { isCreateServerModalOpen, setCreateServerModalOpen, currentUserId, setActiveServerId } = useStore();
  const [serverName, setServerName] = useState('');
  const [icon, setIcon] = useState('');
  const iconInputRef = useRef<HTMLInputElement>(null);

  if (!isCreateServerModalOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setIcon(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = async () => {
    if (!serverName.trim() || !currentUserId) return;

    const newServerId = uuidv4();
    try {
      await db.servers.add({
        id: newServerId,
        name: serverName,
        description: '',
        ownerId: currentUserId,
        icon,
        createdAt: Date.now()
      });
      
      await db.channels.add({
        id: uuidv4(),
        serverId: newServerId,
        name: 'general',
        type: 'text',
        createdAt: Date.now()
      });

      await db.channels.add({
        id: uuidv4(),
        serverId: newServerId,
        name: 'General Voice',
        type: 'voice',
        createdAt: Date.now()
      });

      // Add self as member
      await db.serverMembers.add({
        serverId: newServerId,
        userId: currentUserId,
        role: 'owner',
        joinedAt: Date.now()
      });

      toast.success('Server created!');
      setCreateServerModalOpen(false);
      setActiveServerId(newServerId);
      setServerName('');
      setIcon('');
    } catch (err) {
      toast.error('Failed to create server');
    }
  };

  return (
    <AnimatePresence>
      {isCreateServerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md overflow-hidden rounded-xl bg-[#313338] shadow-2xl"
          >
            <div className="p-6 text-center">
              <button
                onClick={() => setCreateServerModalOpen(false)}
                className="absolute right-4 top-4 rounded-full p-1 text-gray-400 transition-colors hover:bg-[#1e1f22] hover:text-gray-100"
              >
                <X size={24} />
              </button>
              
              <h2 className="mb-2 text-2xl font-bold text-gray-100">Customize your server</h2>
              <p className="mb-6 text-sm text-gray-400">
                Give your new server a personality with a name and an icon. You can always change it later.
              </p>

              <div className="mb-6 flex justify-center">
                <div 
                  className="group relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-500 bg-[#1e1f22] transition-colors hover:border-gray-400"
                  onClick={() => iconInputRef.current?.click()}
                >
                  {icon ? (
                    <img src={icon} alt="Server icon" className="h-full w-full object-cover" />
                  ) : (
                    <Upload size={24} className="text-gray-400 group-hover:text-gray-300" />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="text-[10px] font-bold text-white uppercase">Upload</span>
                  </div>
                </div>
              </div>

              <div className="text-left space-y-2">
                <label className="text-xs font-bold uppercase text-gray-400">Server Name</label>
                <input
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full rounded bg-[#1e1f22] p-2.5 text-gray-100 outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="My Awesome Server"
                />
              </div>
            </div>

            <div className="flex items-center justify-between bg-[#2b2d31] p-4">
              <button
                onClick={() => setCreateServerModalOpen(false)}
                className="text-sm font-medium text-gray-100 hover:underline"
              >
                Back
              </button>
              <button
                onClick={handleCreate}
                disabled={!serverName.trim()}
                className="rounded bg-indigo-500 px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Create
              </button>
            </div>

            <input 
              type="file" 
              ref={iconInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
