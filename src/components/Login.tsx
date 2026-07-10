import React from "react";
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../lib/db';
import { useStore } from '../lib/store';
import { LogIn } from 'lucide-react';
import { motion } from 'framer-motion';

export function Login() {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const setCurrentUserId = useStore(state => state.setCurrentUserId);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !displayName.trim()) {
      setError('Please fill in both fields.');
      return;
    }

    try {
      // Check if user already exists in local DB
      const existingUser = await db.users.where('username').equals(username).first();
      
      if (existingUser) {
        // Log in as existing
        setCurrentUserId(existingUser.id);
      } else {
        // Register new
        const newUser = {
          id: uuidv4(),
          username: username.toLowerCase(),
          displayName,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${displayName}`,
          status: 'online' as const,
          createdAt: Date.now(),
        };
        await db.users.add(newUser);
        setCurrentUserId(newUser.id);
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during login.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#1e1f22] p-4 font-sans text-gray-100">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-2xl bg-[#313338] p-8 shadow-2xl"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500 shadow-lg shadow-indigo-500/30">
            <LogIn size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Welcome back!</h1>
          <p className="mt-2 text-sm text-gray-400">We're so excited to see you again!</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="rounded-md bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}
          
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-[#b5bac1]">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-md bg-[#1e1f22] p-2.5 text-gray-100 placeholder-gray-500 outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="How others see you"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-[#b5bac1]">
              Username <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md bg-[#1e1f22] p-2.5 text-gray-100 placeholder-gray-500 outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Unique identifier"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-indigo-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-600 active:bg-indigo-700"
          >
            Continue
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-400">
          Open this app in a new tab with a different username to test real-time P2P chat!
        </p>
      </motion.div>
    </div>
  );
}
