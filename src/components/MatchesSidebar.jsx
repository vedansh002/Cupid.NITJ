import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function MatchesSidebar({ session }) {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    fetchMatches();
  }, [session.user.id]);

  const fetchMatches = async () => {
    // 1. Get all likes SENT to the current user
    const { data: likesReceived } = await supabase
      .from('likes')
      .select('from_user_id')
      .eq('to_user_id', session.user.id);

    if (!likesReceived || likesReceived.length === 0) return;

    const likerIds = likesReceived.map(l => l.from_user_id);

    // 2. Filter for people you also liked (Mutuals)
    const { data: mutualLikes } = await supabase
      .from('likes')
      .select('to_user_id')
      .eq('from_user_id', session.user.id)
      .in('to_user_id', likerIds);

    if (!mutualLikes || mutualLikes.length === 0) return;

    const matchIds = mutualLikes.map(m => m.to_user_id);

    // 3. Get the actual profile details for those matches
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .in('id', matchIds);

    setMatches(profileData || []);
  };

  return (
    <div className="bg-white border-l border-gray-100 h-screen p-6 w-80 fixed right-0 top-0 hidden lg:block overflow-y-auto shadow-2xl">
      <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
        Your Matches <span className="text-pink-500">🔥</span>
      </h2>
      
      <div className="flex flex-col gap-6">
        {matches.length === 0 ? (
          <p className="text-sm text-gray-400 italic">No matches yet. Keep sending vibes!</p>
        ) : (
          matches.map((match) => (
            <div key={match.id} className="group flex items-center gap-4 p-3 rounded-2xl hover:bg-pink-50 transition-all cursor-pointer border border-transparent hover:border-pink-100">
              <div className="h-14 w-14 rounded-full overflow-hidden border-2 border-pink-200">
                <img src={match.photo_url} className="w-full h-full object-cover" alt={match.full_name} />
              </div>
              <div>
                <p className="font-bold text-gray-900 leading-tight">{match.full_name}</p>
                <p className="text-pink-500 text-sm font-medium">{match.ig_handle}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}