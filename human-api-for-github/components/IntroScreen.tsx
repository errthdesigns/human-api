type IntroScreenProps = {
  onConnect?: () => void;
  midiError?: string | null;
  midiReady?: boolean;
  connectionCount?: number;
};

export default function IntroScreen({ onConnect, midiError, midiReady, connectionCount = 0 }: IntroScreenProps) {
  return (
    <div className="fixed inset-0 bg-black z-10 flex flex-col justify-between p-8 md:p-12">
      <div className="flex justify-end">
        <p className="text-white/60 text-sm md:text-base font-light tracking-wide lowercase">
          hold each other
        </p>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-8">
        <p className="text-white text-2xl md:text-4xl lg:text-5xl font-medium tracking-widest uppercase text-center">
          [WAITING FOR HUMAN CONNECTION]
        </p>
        {onConnect && (
          <button
            type="button"
            onClick={() => {
              onConnect();
            }}
            className="px-6 py-3 border border-white/50 text-white/90 text-sm font-light tracking-wide uppercase hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-white/30"
          >
            {midiReady ? "Touch Me connected — now touch the device" : "Connect Touch Me device"}
          </button>
        )}
        <p className="text-white/50 text-xs text-center max-w-sm">
          {midiReady
            ? `Connection: ${connectionCount}/1 — touch the device to start the video`
            : "Step 1: Click the button above · Step 2: Allow MIDI when prompted · Step 3: Touch the device"}
        </p>
        {midiError && (
          <p className="text-amber-400/90 text-sm max-w-md text-center">
            {midiError}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="text-white/60 text-sm md:text-base font-light tracking-wide lowercase">
          human
        </p>
        <p className="text-white/60 text-sm md:text-base font-light tracking-wide lowercase">
          connection
        </p>
        <p className="text-white/60 text-sm md:text-base font-light tracking-wide lowercase">
          required
        </p>
      </div>
    </div>
  );
}
