import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function SetupProfile({ session, onComplete }) {
  // Initialize from localStorage so data survives a mobile refresh
  const [name, setName] = useState(localStorage.getItem('temp_name') || '');
  const [ig, setIg] = useState(localStorage.getItem('temp_ig') || '');
  const [bio, setBio] = useState(localStorage.getItem('temp_bio') || '');
  const [year, setYear] = useState(localStorage.getItem('temp_year') || '');
  const [gender, setGender] = useState(localStorage.getItem('temp_gender') || '');
  const [preference, setPreference] = useState(localStorage.getItem('temp_pref') || '');
  const [photoUrl, setPhotoUrl] = useState(localStorage.getItem('temp_photo') || '');
  const [uploading, setUploading] = useState(false);

  // Sync every keystroke to localStorage
  useEffect(() => {
    localStorage.setItem('temp_name', name);
    localStorage.setItem('temp_ig', ig);
    localStorage.setItem('temp_bio', bio);
    localStorage.setItem('temp_year', year);
    localStorage.setItem('temp_gender', gender);
    localStorage.setItem('temp_pref', preference);
    localStorage.setItem('temp_photo', photoUrl);
  }, [name, ig, bio, year, gender, preference, photoUrl]);

  const handleUpload = async (e) => {
    try {
      setUploading(true);
      const file = e.target.files[0];
      if (!file) return;

      // STEP 1: PRE-SAVE TEXT DATA 
      // We save the text now so if the phone refreshes during upload, the data is in the DB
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
      const fileName = `${session.user.id}-${Math.random()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // STEP 3: UPDATE PHOTO URL
      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      setPhotoUrl(data.publicUrl);
      
      // Update the DB one last time with the new URL
      await supabase.from('profiles').update({ photo_url: data.publicUrl }).eq('id', session.user.id);

    } catch (error) {
      alert('Mobile Upload Error: ' + error.message);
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
      localStorage.clear(); // Clear temp data on success
      alert("Profile Live! 🚀");
      onComplete();
    }
  };

  return (
    <div className="flex flex-col gap-4 p-8 bg-white rounded-[2.5rem] shadow-2xl max-w-md mx-auto my-10">
      <div className="text-center mb-4">
        <h3 className="text-2xl font-black text-gray-900 italic">Cupid.NITJ🏹</h3>
        <p className="text-gray-400 text-sm font-medium">Safe from mobile refreshes!</p>
      </div>
      
      <input value={name} className="border-2 border-gray-50 p-4 rounded-2xl outline-none text-black" placeholder="Full Name" onChange={(e) => setName(e.target.value)} />
      <input value={ig} className="border-2 border-gray-50 p-4 rounded-2xl outline-none text-black" placeholder="Instagram Handle" onChange={(e) => setIg(e.target.value)} />

      <select value={year} onChange={(e) => setYear(e.target.value)} className="border-2 border-gray-50 p-4 rounded-2xl text-black bg-white">
        <option value="">Select Year</option>
        <option value="1st Year">1st Year</option>
        <option value="2nd Year">2nd Year</option>
        <option value="3rd Year">3rd Year</option>
        <option value="4th Year">4th Year</option>
        <option value="M.Tech 1st Year">M.Tech 1st Year</option>
        <option value="M.Tech 2nd Year">M.Tech 2nd Year</option>
      </select>

      <div className="grid grid-cols-2 gap-4">
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="border-2 border-gray-50 p-4 rounded-2xl text-black bg-white">
          <option value="">I am...</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <select value={preference} onChange={(e) => setPreference(e.target.value)} className="border-2 border-gray-50 p-4 rounded-2xl text-black bg-white">
          <option value="">Interested in...</option>
          <option value="female">Females</option>
          <option value="male">Males</option>
          <option value="both">Both</option>
        </select>
      </div>

      <div className="bg-gray-50 p-6 rounded-2xl border-2 border-dashed text-center relative">
        <label className="text-xs font-black text-gray-400 block mb-2">PICK PHOTO 📸</label>
        <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="text-xs" />
        {uploading && <div className="absolute inset-0 bg-white/90 flex items-center justify-center font-bold text-pink-500 animate-pulse">SAVING DATA & UPLOADING...</div>}
      </div>

      {photoUrl && <div className="h-48 w-full rounded-2xl overflow-hidden shadow-xl border-4 border-white"><img src={photoUrl} className="w-full h-full object-cover" alt="Preview" /></div>}

      <textarea value={bio} className="border-2 border-gray-50 p-4 rounded-2xl outline-none text-black h-28" placeholder="Tell us about yourself..." onChange={(e) => setBio(e.target.value)} />

      <button onClick={saveProfile} className="bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black py-5 rounded-[2rem] shadow-lg mt-4 text-lg">SAVE & JOIN THE FEED 🚀</button>
    </div>
  );
}