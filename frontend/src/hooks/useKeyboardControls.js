import { useEffect, useRef } from 'react';

const KEY_MAP = {
  ArrowLeft: ['prev'],
  ArrowRight: ['next'],
  Escape: ['stop'],
  Enter: ['start', 'edit'],
};

/**
 * Maps keyboard keys onto the device keys.
 * Calls back with the device key id so the key can show a press.
 */
export default function useKeyboardControls(bindings, onPress) {
  const bindingsRef = useRef(bindings);
  const onPressRef = useRef(onPress);

  useEffect(() => {
    bindingsRef.current = bindings;
    onPressRef.current = onPress;
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      const keyId = KEY_MAP[event.key]?.find((id) => bindingsRef.current[id]);
      if (!keyId) return;
      event.preventDefault();
      onPressRef.current(keyId);
      bindingsRef.current[keyId].onPress();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
