/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Toaster } from 'react-hot-toast';
import { useStore } from './lib/store';
import { Login } from './components/Login';
import { Layout } from './components/Layout';
import { usePeer } from './hooks/usePeer';

export default function App() {
  const currentUserId = useStore(state => state.currentUserId);
  
  // Initialize peer hook to listen for incoming connections and handle them globally
  usePeer();

  return (
    <>
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#313338',
          color: '#fff',
        }
      }} />
      {!currentUserId ? <Login /> : <Layout />}
    </>
  );
}
