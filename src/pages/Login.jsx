import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) alert(error.message);
      else alert("Welcome! Now complete your profile. 🚀");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        // CATCHES WRONG PASSWORD OR MISSING USER
        alert("Login failed: " + error.message); 
      } else {
        alert("Logged in! ✨");
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-10 border border-gray-100">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter mb-2 italic">Cupid.NITJ</h1>
          <p className="text-gray-400 font-medium tracking-wide">NIT Jalandhar Vibe Check</p>
        </div>

        <form onSubmit={handleAuth} className="flex flex-col gap-4">
          <input 
            type="email" 
            placeholder="College Email" 
            className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            className="border-2 border-gray-50 p-4 rounded-2xl focus:border-pink-500 outline-none transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button 
            type="submit" 
            disabled={loading}
            className="bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black py-4 rounded-2xl shadow-lg active:scale-95 transition-all mt-4"
          >
            {loading ? "PROCESSING..." : isSignUp ? "CREATE ACCOUNT ✨" : "LOG IN 🚀"}
          </button>
        </form>

        <button 
          onClick={() => setIsSignUp(!isSignUp)}
          className="w-full text-center mt-6 text-sm font-bold text-gray-400 hover:text-pink-500 transition-colors"
        >
          {isSignUp ? "Already have an account? Log In" : "New here? Create an Account"}
        </button>
      </div>
    </div>
  );
}