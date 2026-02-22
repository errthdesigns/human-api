export default function ConnectionLostScreen() {
  return (
    <div className="fixed inset-0 bg-black/85 z-20 flex flex-col justify-between p-8 md:p-12 pointer-events-none">
      <div className="flex justify-end text-right max-w-[200px] ml-auto">
        <p className="text-white/70 text-sm md:text-base font-light leading-relaxed lowercase">
          come back when
          <br />
          you&apos;re both here
        </p>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <p className="text-white text-xl md:text-3xl lg:text-4xl font-medium tracking-widest uppercase">
          [SIGNAL LOST]
        </p>
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="text-white/60 text-sm md:text-base font-light tracking-wide lowercase">
          one of you left
        </p>
      </div>
    </div>
  );
}
