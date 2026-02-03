import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function SetupProfile({ session, onComplete }) {
  const [name, setName] = useState('');
  const [ig, setIg] = useState('');
  const [bio, setBio] = useState('');
  const [year, setYear] = useState('');
  const [gender, setGender] = useState('');
  const [preference, setPreference] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1. RECOVERY LOGIC: On load, check the DB for any "half-finished" profile
  useEffect(() => {
    const recoverProfile = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (data && !error) {
        setName(data.full_name || '');
        setIg(data.ig_handle || '');
        setBio(data.bio || '');
        setYear(data.year || '');
        setGender(data.gender || '');
        setPreference(data.preference || '');
        setPhotoUrl(data.photo_url || '');
      }
      setLoading(false);
    };
    recoverProfile();
  }, [session.user.id]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);

      // STEP 1: PRE-SAVE TEXT DATA
      // We push the current text state to Supabase so it's waiting for us if the page reloads
      await supabase.from('profiles').upsert({
        id: session.user.id,
        full_name: name,
        ig_handle: ig,
        bio: bio,
        year: year,
        gender: gender,
        preference: preference,
        updated_at: new Date(),
      });

      // STEP 2: UPLOAD PHOTO
      const fileExt = file.name.split('.').pop();
      const fileName = `${session.user.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // STEP 3: UPDATE PHOTO URL & PREVIEW
      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      setPhotoUrl(data.publicUrl);
      
      // Save the URL to the DB immediately
      await supabase.from('profiles').update({ photo_url: data.publicUrl }).eq('id', session.user.id);

    } catch (error) {
      alert('Upload Issue: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async () => {
    if (!name || !ig || !photoUrl || !year || !gender || !preference) {
      return alert("Wait! We need your details and photo to join the feed.");
    }

    const { error } = await supabase.from('profiles').upsert({
      id: session.user.id,
      full_name: name,
      ig_handle: ig,
      photo_url: photoUrl,
      bio: bio,
      year: year,
      gender: gender,
      preference: preference,
      updated_at: new Date(),
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Profile Live! 🚀");
      onComplete();
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-pink-500"></div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-8 bg-white rounded-[2.5rem] shadow-2xl max-w-md mx-auto my-10 border border-gray-100">
      <div className="text-center mb-4">
        <h3 className="text-2xl font-black text-gray-900 italic">Cupid.NITJ🏹</h3>
        <p className="text-gray-400 text-sm font-medium">Auto-saving your progress...</p>
      </div>
      
      <input value={name} className="border-2 border-gray-50 p-4 rounded-2xl outline-none text-black transition-all focus:border-pink-300" placeholder="Full Name" onChange={(e) => setName(e.target.value)} />
      <input value={ig} className="border-2 border-gray-50 p-4 rounded-2xl outline-none text-black transition-all focus:border-pink-300" placeholder="Instagram Handle" onChange={(e) => setIg(e.target.value)} />

      <select value={year} onChange={(e) => setYear(e.target.value)} className="border-2 border-gray-50 p-4 rounded-2xl text-black bg-white cursor-pointer">
        <option value="">Select Year</option>
        <option value="1st Year">1st Year</option>
        <option value="2nd Year">2nd Year</option>
        <option value="3rd Year">3rd Year</option>
        <option value="4th Year">4th Year</option>
        <option value="M.Tech 1st Year">M.Tech 1st Year</option>
        <option value="M.Tech 2nd Year">M.Tech 2nd Year</option>
      </select>

      <div className="grid grid-cols-2 gap-4">
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="border-2 border-gray-50 p-4 rounded-2xl text-black bg-white cursor-pointer">
          <option value="">I am...</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <select value={preference} onChange={(e) => setPreference(e.target.value)} className="border-2 border-gray-50 p-4 rounded-2xl text-black bg-white cursor-pointer">
          <option value="">Interested in...</option>
          <option value="female">Females</option>
          <option value="male">Males</option>
          <option value="both">Both</option>
        </select>
      </div>

      <div className="bg-gray-50 p-6 rounded-2xl border-2 border-dashed border-gray-200 text-center relative overflow-hidden">
        <label className="text-xs font-black text-gray-400 block mb-2 uppercase">Pick Your Best Photo 📸</label>
        <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="text-xs text-gray-500" />
        {uploading && (
          <div className="absolute inset-0 bg-white/95 flex items-center justify-center font-bold text-pink-500 animate-pulse">
            SAVING & UPLOADING...
          </div>
        )}
      </div>

      {photoUrl && (
        <div className="h-48 w-full rounded-2xl overflow-hidden shadow-xl border-4 border-white transform transition-transform hover:scale-105">
          <img src={photoUrl} className="w-full h-full object-cover" alt="Preview" />
        </div>
      )}

      <textarea value={bio} className="border-2 border-gray-50 p-4 rounded-2xl outline-none text-black h-28 resize-none" placeholder="Tell us about yourself..." onChange={(e) => setBio(e.target.value)} />

      <button onClick={saveProfile} className="bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black py-5 rounded-[2rem] shadow-lg shadow-pink-100 active:scale-95 transition-all mt-4 text-lg hover:brightness-110">
        SAVE & JOIN THE FEED 🚀
      </button>
    </div>
  );
}