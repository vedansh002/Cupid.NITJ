import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Matches({ session }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) fetchMatches();
  }, [session]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      // 1. Find all users that the current user has liked
      const { data: myLikes } = await supabase
        .from('likes')
        .select('to_user_id')
        .eq('from_user_id', session.user.id);

      if (myLikes?.length > 0) {
        const myLikedIds = myLikes.map(l => l.to_user_id);

        // 2. Check which of those users have liked the current user back (Reciprocity)
        const { data: reciprocalLikes } = await supabase
          .from('likes')
          .select('from_user_id')
          .eq('to_user_id', session.user.id)
          .in('from_user_id', myLikedIds);

        if (reciprocalLikes?.length > 0) {
          const matchIds = reciprocalLikes.map(l => l.from_user_id);
          
          // 3. Fetch the full profiles for these confirmed matches
          const { data: matchedProfiles } = await supabase
            .from('profiles')
            .select('*')
            .in('id', matchIds);
          
          if (matchedProfiles) setMatches(matchedProfiles);
        }
      }
    } catch (error) {
      console.error("Error fetching matches:", error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center p-20">
      <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 animate-in fade-in duration-500">
      <header className="mb-10">
        <h2 className="text-4xl font-black text-gray-900 tracking-tight">Your Matches 🔥</h2>
        <p className="text-gray-400 font-medium">People who vibed back with you at NITJ.</p>
      </header>
      
      {matches.length === 0 ? (
        <div className="bg-white rounded-[3rem] p-16 text-center shadow-sm border border-gray-100">
          <span className="text-6xl mb-4 block">🏹</span>
          <p className="text-gray-400 text-lg font-bold">No matches yet. Keep sending vibes!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {matches.map((match) => (
            <div key={match.id} className="bg-white rounded-[2.5rem] p-5 shadow-xl flex items-center gap-6 border-4 border-white transition-all hover:scale-[1.03] hover:shadow-2xl">
              {/* Profile Image with fixed dimensions for the list view */}
              <div className="w-24 h-24 flex-shrink-0">
                <img 
                  src={match.photo_url} 
                  className="w-full h-full rounded-3xl object-cover shadow-md" 
                  alt={match.full_name} 
                />
              </div>

              <div className="flex-1 overflow-hidden">
                <h3 className="font-black text-xl text-gray-900 truncate">
                  {match.full_name}
                </h3>
                {/* DYNAMIC TEXT: Shows the Match's Academic Year */}
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-3">
                  {match.year || 'NITJ Student'}
                </p>
                
                <div className="flex flex-col gap-2">
                  <p className="text-pink-500 font-black text-sm italic">@{match.ig_handle}</p>
                  <a 
                    href={`https://instagram.com/${match.ig_handle}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center justify-center bg-gray-900 text-white text-[10px] font-black px-4 py-3 rounded-xl hover:bg-pink-500 transition-colors uppercase tracking-widest"
                  >
                    Send a DM 📸
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}