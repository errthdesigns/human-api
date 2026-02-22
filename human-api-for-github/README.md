# Human API

A web experience driven by the **Playtronica Touch Me** device. Connect via USB, allow MIDI in the browser, then touch the device to trigger a full-screen video. When the connection is lost, the video pauses and a “[SIGNAL LOST]” overlay appears.

## Tech

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS**
- **Web MIDI API** for Touch Me input
- **Framer Motion** (if used elsewhere)

## Setup

1. **Clone and install**

   ```bash
   git clone <your-repo-url>
   cd "Human API"
   npm install
   ```

2. **Video (optional)**

   - Default video path: `public/videos/erin_A_close-up_of_a_closed_elegant_flower_made_from_silk_on__c4942aca-549e-46dd-8ba3-39d900fce746_0.mp4`
   - Put your `.mp4` in `public/videos/` with that filename, or set `NEXT_PUBLIC_VIDEO_SRC` in `.env.local` to your video path or URL.

3. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Use **Chrome** (or another browser with Web MIDI support).

4. **Connect Touch Me**

   - Plug in the Touch Me device via USB.
   - On the intro screen, click **“Connect Touch Me device”** and allow MIDI when prompted.
   - Touch the device to start the video; release or disconnect to see “[SIGNAL LOST]”.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — run production server
- `npm run lint` — run lint

## License

Private / your choice.
