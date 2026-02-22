"use client";

import { useState, useEffect, useCallback, useRef } from "react";

/** Active touch: (channel << 8) | noteNumber for uniqueness */
function touchKey(channel: number, note: number) {
  return (channel << 8) | note;
}

/**
 * Touch Me Playtronica device via Web MIDI API.
 * The device appears as a MIDI input; we count active note-on touches (0, 1, or 2).
 */
export function useTouchMeConnection() {
  const [connectionCount, setConnectionCount] = useState(0);
  const [midiReady, setMidiReady] = useState(false);
  const [midiError, setMidiError] = useState<string | null>(null);
  const [selectedInputId, setSelectedInputId] = useState<string | null>(null);
  const activeTouchesRef = useRef<Set<number>>(new Set());
  const activeCCRef = useRef<Map<number, number>>(new Map()); // ccNumber -> value (for touch devices that use CC)
  const lastLogRef = useRef(0);

  const handleMessage = useCallback((e: MIDIMessageEvent, setCount: (n: number) => void) => {
    const [status, data1, data2] = e.data ?? [];
    if (status === undefined) return;

    const channel = status & 0x0f;
    const type = status >> 4;

    // Ignore active sensing and clock (noise)
    if (status === 0xfe || status === 0xf8) return;

    // Debug: log MIDI messages (throttled) - add ?midi=1 to URL for verbose log
    const verbose = typeof window !== "undefined" && window.location?.search?.includes("midi=1");
    if (verbose) {
      const now = Date.now();
      if (now - lastLogRef.current > 500) {
        lastLogRef.current = now;
        const typeStr = type === 0x9 ? "noteon" : type === 0x8 ? "noteoff" : type === 0xb ? "cc" : `0x${type.toString(16)}`;
        console.log("[MIDI]", { status, data1, data2, channel, type: typeStr });
      }
    }

    // Note On (0x90-0x9F) / Note Off (0x80-0x8F)
    if (type === 0x9 || type === 0x8) {
      const note = data1 ?? 0;
      const velocity = type === 0x8 ? 0 : (data2 ?? 0);
      const key = touchKey(channel, note);
      if (velocity > 0) {
        activeTouchesRef.current.add(key);
      } else {
        activeTouchesRef.current.delete(key);
      }
      setCount(Math.min(activeTouchesRef.current.size, 2));
      return;
    }

    // Control Change (0xB0-0xBF) - many touch/capacitive devices use CC for pressure
    if (type === 0xb) {
      const ccNumber = data1 ?? 0;
      const value = data2 ?? 0;
      const threshold = 8;
      if (value > threshold) {
        activeCCRef.current.set(ccNumber, value);
      } else {
        activeCCRef.current.delete(ccNumber);
      }
      setCount(Math.min(activeCCRef.current.size, 2));
      return;
    }

    // Any other message type: treat as "something touched" = 1 connection
    // (Touch Me might send pitch bend, aftertouch, program change, etc.)
    setCount(1);
  }, []);

  const requestAccess = useCallback(async () => {
    setMidiError(null);
    if (!navigator.requestMIDIAccess) {
      setMidiError("MIDI not supported. Use Chrome or Edge.");
      return;
    }
    try {
      const access = await navigator.requestMIDIAccess();
      setMidiReady(true);

      const inputs = Array.from(access.inputs.values());
      if (inputs.length === 0) {
        setMidiError("No MIDI device found. Connect Touch Me via USB.");
        return;
      }

      // Use first input, or prefer one whose name suggests Touch Me
      const touchMe = inputs.find(
        (i) =>
          /touch\s*me|playtronica/i.test(i.name ?? "") || /touch/i.test(i.name ?? "")
      );
      const input = touchMe ?? inputs[0];
      setSelectedInputId(input.id);
      console.log("[Touch Me] Using MIDI input:", input.name, "| All inputs:", inputs.map((i) => i.name));

      input.onmidimessage = (e: MIDIMessageEvent) => {
        handleMessage(e, setConnectionCount);
      };

      access.onstatechange = () => {
        const inputs = Array.from(access.inputs.values());
        if (inputs.length === 0) {
          setConnectionCount(0);
          setSelectedInputId(null);
          return;
        }
        // If we don't have an input yet, attach to the first one (device connected after page load)
        const current = inputs.find((i) => i.id === selectedInputId);
        if (!current && inputs[0]) {
          const input = inputs.find((i) => /touch|playtronica/i.test(i.name ?? "")) ?? inputs[0];
          setSelectedInputId(input.id);
          input.onmidimessage = (e: MIDIMessageEvent) => handleMessage(e, setConnectionCount);
          console.log("[Touch Me] Attached to MIDI input:", input.name);
        }
      };
    } catch (err) {
      setMidiError(err instanceof Error ? err.message : "Could not access MIDI.");
    }
  }, []);

  // Re-request on mount if we already have permission (e.g. page refresh)
  useEffect(() => {
    if (!navigator.requestMIDIAccess) return;
    navigator.requestMIDIAccess()
      .then((access) => {
        const inputs = Array.from(access.inputs.values());
        if (inputs.length > 0) {
          const touchMe = inputs.find(
            (i) => /touch\s*me|playtronica|touch/i.test(i.name ?? "")
          );
          const input = touchMe ?? inputs[0];
          setMidiReady(true);
          setSelectedInputId(input.id);
          input.onmidimessage = (e: MIDIMessageEvent) => {
            handleMessage(e, setConnectionCount);
          };
          console.log("[Touch Me] Auto-attached to MIDI input:", input.name);
        }
        access.onstatechange = () => {
          const inputs = Array.from(access.inputs.values());
          if (inputs.length === 0) {
            setConnectionCount(0);
            setSelectedInputId(null);
          }
        };
      })
      .catch(() => {});
  }, [handleMessage]);

  // Dev fallback: keyboard 0/1/2 when MIDI isn't connected
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "0") setConnectionCount(0);
      else if (e.key === "1") setConnectionCount(1);
      else if (e.key === "2") setConnectionCount(2);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return {
    connectionCount,
    isFullyConnected: connectionCount === 2,
    midiReady,
    midiError,
    requestAccess,
  };
}
