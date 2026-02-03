import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function SetupProfile({ session, onComplete }) {
  // 1. Initialize state from LocalStorage to prevent data loss on mobile refresh
  const [name, setName] = useState(localStorage.getItem('cp_name') || '');
  const [ig, setIg] = useState(localStorage.getItem('cp_ig') || '');
  const [photoUrl, setPhotoUrl] = useState(localStorage.getItem('cp_photo') || '');
  const [bio, setBio] = useState(localStorage.getItem('cp_bio') || '');
  const [year, setYear] = useState(localStorage.getItem('cp_year') || '');
  const [gender, setGender] = useState(localStorage.getItem('cp_gender') || '');
  const [preference, setPreference] = useState(localStorage.getItem('cp_pref') || '');
  
  const [uploading, setUploading] = useState(false);

  // 2. Persistent Sync: Save to LocalStorage whenever any field changes
  useEffect(() => {
    localStorage.setItem('cp_name', name);
    localStorage.setItem('cp_ig', ig);
    localStorage.setItem('cp_bio', bio);
    localStorage.setItem('cp_photo', photoUrl);
    localStorage.setItem('cp_year', year);
    localStorage.setItem('cp_gender', gender);
    localStorage.setItem('cp_pref', preference);
  }, [name, ig, bio, photoUrl, year, gender, preference]);

  useEffect(() => {
    const fetchCurrentProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (data) {
        // Only update state if the user hasn't already typed something locally
        if (!name) setName(data.full_name || '');
        if (!ig) setIg(data.ig_handle || '');
        if (!bio) setBio(data.bio || '');
        if (!photoUrl) setPhotoUrl(data.photo_url || '');
        if (!year) setYear(data.year || '');
        if (!gender) setGender(data.gender || '');
        if (!preference) setPreference(data.preference || '');
      }
    };

    fetchCurrentProfile();
  }, [session.user.id]);

  const handleUpload = async (e) => {
    try {
      setUploading(true);
      const file = e.target.files[0];
      if (!file) return;

      const fileExt = file.name.split('.').pop();
      const fileName = `${session.user.id}-${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      
      // Save the URL immediately to both state and localStorage
      setPhotoUrl(data.publicUrl);
      localStorage.setItem('cp_photo', data.publicUrl);
      
    } catch (error) {
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async () => {
    if (!name || !ig || !photoUrl || !year || !gender || !preference) {
      return alert("Wait! We need your details and preferences to join the feed.");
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
      // 3. Cleanup: Wipe local storage only after a successful database save
      localStorage.removeItem('cp_name');
      localStorage.removeItem('cp_ig');
      localStorage.removeItem('cp_bio');
      localStorage.removeItem('cp_photo');
      localStorage.removeItem('cp_year');
      localStorage.removeItem('cp_gender');
      localStorage.removeItem('cp_pref');
      
      alert("Profile Live! 🚀");
      onComplete();
    }
  };

  return (
    <div className="flex flex-col gap-4 p-8 bg-white rounded-[2.5rem] shadow-2xl border border-gray-50 max-w-md mx-auto my-10 animate-in fade-in zoom-in duration-300">
      {/* ... (Keep your existing JSX layout exactly as it was) ... */}
      <div className="text-center mb-4">
        <h3 className="text-2xl font-black text-gray-900 tracking-tight italic">Cupid.NITJ🏹</h3>
        <p className="text-gray-400 text-sm font-medium">Create your profile to start vibing</p>
      </div>
      
      <input 
        value={name}
        className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black transition-all"
        placeholder="Full Name" 
        onChange={(e) => setName(e.target.value)} 
      />
      
      <input 
        value={ig}
        className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black transition-all"
        placeholder="Instagram Handle" 
        onChange={(e) => setIg(e.target.value)} 
      />

      <select 
        value={year} 
        onChange={(e) => setYear(e.target.value)}
        className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black bg-white cursor-pointer"
      >
        <option value="">Select Your Year</option>
        <optgroup label="B.Tech/BSc">
          <option value="1st Year">1st Year</option>
          <option value="2nd Year">2nd Year</option>
          <option value="3rd Year">3rd Year</option>
          <option value="4th Year">4th Year</option>
        </optgroup>
        <optgroup label="M.Tech">
          <option value="M.Tech 1st Year">M.Tech 1st Year</option>
          <option value="M.Tech 2nd Year">M.Tech 2nd Year</option>
        </optgroup>
      </select>

      <div className="grid grid-cols-2 gap-4">
        <select 
          value={gender} 
          onChange={(e) => setGender(e.target.value)}
          className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black bg-white cursor-pointer"
        >
          <option value="">I am...</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <select 
          value={preference} 
          onChange={(e) => setPreference(e.target.value)}
          className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black bg-white cursor-pointer"
        >
          <option value="">Interested in...</option>
          <option value="female">Females</option>
          <option value="male">Males</option>
          <option value="both">Both</option>
        </select>
      </div>

      <div className="bg-gray-50 p-6 rounded-2xl border-2 border-dashed border-gray-200 text-center relative overflow-hidden">
        <label className="text-xs font-black text-gray-400 block mb-2 uppercase tracking-widest">
          Choose Your Best Photo 📸
        </label>
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleUpload} 
          disabled={uploading} 
          className="text-xs text-gray-500 cursor-pointer" 
        />
        {uploading && (
          <div className="absolute inset-0 bg-white/90 flex items-center justify-center font-bold text-pink-500 animate-pulse">
            Uploading...
          </div>
        )}
      </div>

      {photoUrl && (
        <div className="h-48 w-full rounded-2xl overflow-hidden shadow-xl border-4 border-white">
           <img src={photoUrl} className="w-full h-full object-cover" alt="Preview" />
        </div>
      )}

      <textarea 
        value={bio}
        className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black transition-all resize-none h-28"
        placeholder="Tell us about yourself..." 
        onChange={(e) => setBio(e.target.value)} 
      />

      <button 
        onClick={saveProfile}
        className="bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black py-5 rounded-[2rem] shadow-lg mt-4 text-lg hover:brightness-110"
      >
        SAVE & JOIN THE FEED 🚀
      </button>
    </div>
  );
}