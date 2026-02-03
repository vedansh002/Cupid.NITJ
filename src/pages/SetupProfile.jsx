import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function SetupProfile({ session, onComplete }) {
  const [name, setName] = useState('');
  const [ig, setIg] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [bio, setBio] = useState('');
  
  // Year and Preference State
  const [year, setYear] = useState('');
  const [gender, setGender] = useState('');
  const [preference, setPreference] = useState('');

  useEffect(() => {
    const fetchCurrentProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (data) {
        setName(data.full_name || '');
        setIg(data.ig_handle || '');
        setBio(data.bio || '');
        setPhotoUrl(data.photo_url || '');
        setYear(data.year || '');
        setGender(data.gender || '');
        setPreference(data.preference || '');
      }
    };

    fetchCurrentProfile();
  }, [session.user.id]);

  const handleUpload = async (e) => {
    try {
      setUploading(true);
      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${session.user.id}-${Math.random()}.${fileExt}`;

      // 1. Upload to Storage bucket 'avatars'
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      setPhotoUrl(data.publicUrl);
    } catch (error) {
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async () => {
    // REQUIREMENT: No empty critical fields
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
      alert("Profile Live! 🚀");
      onComplete(); // Signals App.jsx to switch to Dashboard
    }
  };

  return (
    <div className="flex flex-col gap-4 p-8 bg-white rounded-[2.5rem] shadow-2xl border border-gray-50 max-w-md mx-auto my-10 animate-in fade-in zoom-in duration-300">
      <div className="text-center mb-4">
        <h3 className="text-2xl font-black text-gray-900 tracking-tight italic">Cupid.NITJ🏹</h3>
        <p className="text-gray-400 text-sm font-medium">Create your profile to start vibing</p>
      </div>
      
      {/* Identity Information */}
      <input 
        value={name}
        className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black transition-all"
        placeholder="Full Name" 
        onChange={(e) => setName(e.target.value)} 
      />
      
      <input 
        value={ig}
        className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black transition-all"
        placeholder="Instagram Handle (e.g. nitj_vibes)" 
        onChange={(e) => setIg(e.target.value)} 
      />

      {/* Year Selection with M.Tech Options */}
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

      {/* Gender & Matching Preferences */}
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

      {/* Photo Upload Section */}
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

      {/* Image Preview */}
      {photoUrl && (
        <div className="h-48 w-full rounded-2xl overflow-hidden shadow-xl border-4 border-white transition-all transform hover:scale-[1.02]">
           <img src={photoUrl} className="w-full h-full object-cover" alt="Preview" />
        </div>
      )}

      {/* Bio / Hobbies */}
      <textarea 
        value={bio}
        className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none text-black transition-all resize-none h-28"
        placeholder="Tell us about yourself... (e.g., Coding enthusiast, night owl at the library, or a football fan)" 
        onChange={(e) => setBio(e.target.value)} 
      />

      {/* Submit Button */}
      <button 
        onClick={saveProfile}
        className="bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black py-5 rounded-[2rem] shadow-lg shadow-pink-100 active:scale-95 transition-all mt-4 text-lg hover:brightness-110"
      >
        SAVE & JOIN THE FEED 🚀
      </button>
    </div>
  );
}