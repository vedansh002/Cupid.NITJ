export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      {/* Animated Spinner */}
      <div className="w-12 h-12 border-4 border-pink-100 border-t-pink-500 rounded-full animate-spin"></div>
      <p className="text-gray-400 font-medium animate-pulse">Finding fresh vibes...</p>
    </div>
  );
}