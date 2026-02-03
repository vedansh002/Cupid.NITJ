import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import Auth from './pages/Login';
import Dashboard from './pages/Dashboard';
import SetupProfile from './pages/SetupProfile';
import Matches from './pages/Matches'; // Ensure this matches your file name!

export default function App() {
  const [session, setSession] = useState(null);
  const [hasProfile, setHasProfile] = useState(false);
  const [appLoading, setAppLoading] = useState(true);
  
  // NEW: State to toggle between Discovery and Matches
  const [currentView, setCurrentView] = useState('discover');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) checkProfile(session.user.id);
      else setAppLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) checkProfile(session.user.id);
      else {
        setHasProfile(false);
        setAppLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkProfile = async (userId) => {
    setAppLoading(true);
    const { data } = await supabase.from('profiles').select('id').eq('id', userId).single();
    if (data) setHasProfile(true);
    else setHasProfile(false);
    setAppLoading(false);
  };

  if (appLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {!session ? (
        <Auth />
      ) : (
        <>
          <nav className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
            <h1 className="text-2xl font-black text-pink-500 italic cursor-pointer" onClick={() => setCurrentView('discover')}>
              Cupid.NITJ
            </h1>
            <div className="flex gap-4">
              {hasProfile && (
                <>
                  {/* NEW: Button to toggle views */}
                  <button 
                    onClick={() => setCurrentView(currentView === 'discover' ? 'matches' : 'discover')}
                    className="text-gray-600 font-bold hover:text-pink-500 transition-colors"
                  >
                    {currentView === 'discover' ? 'View Matches 🔥' : 'Back to Discover'}
                  </button>
                  <button onClick={() => setHasProfile(false)} className="text-gray-400 font-bold hover:text-gray-600 transition-colors">
                    Edit Profile
                  </button>
                </>
              )}
              <button onClick={() => supabase.auth.signOut()} className="bg-gray-100 text-gray-900 font-bold px-6 py-2 rounded-xl hover:bg-gray-200 transition-all">
                Logout
              </button>
            </div>
          </nav>

          <main>
            {!hasProfile ? (
              <SetupProfile session={session} onComplete={() => setHasProfile(true)} />
            ) : currentView === 'discover' ? (
              <Dashboard session={session} onEditProfile={() => setHasProfile(false)} />
            ) : (
              /* THIS IS THE NEW PAGE */
              <Matches session={session} />
            )}
          </main>
        </>
      )}
    </div>
  );
}