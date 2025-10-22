export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-pink-400">
      <div className="relative w-12 h-12 mb-4">
        <div className="absolute inset-0 rounded-full border-4 border-pink-500/30"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-pink-500 animate-spin"></div>
        <div className="absolute inset-0 blur-md border-4 border-transparent border-t-pink-400 animate-spin"></div>
      </div>
      <p className="text-lg font-semibold tracking-wide drop-shadow-[0_0_8px_#ff2b80aa] animate-pulse">
        Загрузка...
      </p>
    </div>
  );
}
