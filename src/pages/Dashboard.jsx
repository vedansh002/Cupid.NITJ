import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import MatchesSidebar from '../components/MatchesSidebar';
import Loading from '../components/Loading';

export default function Dashboard({ session, onEditProfile }) {
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, [session.user.id]);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      // 1. Fetch current user's preference to filter the feed
      const { data: myProfile, error: profileError } = await supabase
        .from('profiles')
        .select('preference')
        .eq('id', session.user.id)
        .single();

      if (profileError) throw profileError;

      // 2. Build query: Exclude self and filter by preference
      let query = supabase
        .from('profiles')
        .select('*')
        .neq('id', session.user.id);

      // Only filter if they haven't chosen "both"
      if (myProfile.preference && myProfile.preference !== 'both') {
        query = query.eq('gender', myProfile.preference);
      }

      const { data, error: fetchError } = await query;
      
      if (fetchError) throw fetchError;
      if (data) setProfiles(data);
    } catch (error) {
      console.error("Error fetching profiles:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const nextCard = () => setCurrentIndex((prev) => prev + 1);

  const handleLike = async (targetId, targetName, targetIg) => {
    const { error } = await supabase.from('likes').insert({ 
      from_user_id: session.user.id, 
      to_user_id: targetId 
    });

    if (!error) {
      // Check for a mutual match
      const { data: match } = await supabase
        .from('likes')
        .select('*')
        .eq('from_user_id', targetId)
        .eq('to_user_id', session.user.id)
        .single();

      if (match) {
        alert(`💥 IT'S A MATCH! 💥\n\n${targetName} liked you too!\nInstagram: ${targetIg}`);
      }
    }
    nextCard();
  };

  const currentProfile = profiles[currentIndex];

  if (loading) return <Loading />;

  return (
    <div className="flex min-h-screen bg-gray-50 overflow-x-hidden">
      <div className="flex-1 lg:mr-80 py-12 px-4 flex flex-col items-center">
        <h2 className="text-3xl font-black text-gray-900 mb-10 tracking-tight">Discover People</h2>
        
        {currentProfile ? (
          <div key={currentIndex} className="w-[380px] bg-white rounded-[3rem] shadow-2xl overflow-hidden border-[6px] border-white relative animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            <div className="aspect-[3/4] w-full relative bg-gray-200 overflow-hidden">
              <img 
                src={currentProfile.photo_url} 
                className="w-full h-full object-cover object-center" 
                alt="vibe" 
              />
              
              <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
              
              <div className="absolute bottom-8 left-8 right-8 text-white">
                <h3 className="text-4xl font-bold leading-tight drop-shadow-md">
                  {currentProfile.full_name}
                </h3>
                {/* DYNAMIC TEXT: Shows NIT Jalandhar and the actual Year */}
                <p className="text-pink-400 font-black uppercase text-xs tracking-widest mb-4">
                  NIT Jalandhar • {currentProfile.year || 'Student'}
                </p>
                
                {currentProfile.bio && (
                  <div className="bg-black/20 backdrop-blur-md border border-white/10 p-4 rounded-2xl">
                    <p className="text-sm text-gray-100 italic leading-relaxed line-clamp-3">
                      "{currentProfile.bio}"
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-5 bg-white flex gap-4">
              <button 
                onClick={nextCard} 
                className="flex-1 bg-gray-100 text-gray-400 font-black py-5 rounded-[2rem] active:scale-95 transition-all text-lg hover:bg-gray-200"
              >
                REJECT 👎
              </button>
              <button 
                onClick={() => handleLike(currentProfile.id, currentProfile.full_name, currentProfile.ig_handle)}
                className="flex-[2] bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black py-5 rounded-[2rem] shadow-lg shadow-pink-100 active:scale-95 transition-all text-lg"
              >
                SEND VIBE ✨
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg font-medium">No more vibes today!</p>
            <button 
              onClick={() => {
                setCurrentIndex(0);
                fetchProfiles();
              }} 
              className="mt-4 text-pink-500 font-bold underline hover:text-pink-600 transition-colors"
            >
              Restart Discovery
            </button>
          </div>
        )}
      </div>
      <MatchesSidebar session={session} />
    </div>
  );
}