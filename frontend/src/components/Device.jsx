import React, { useCallback, useEffect, useState } from 'react';
import '../styles/Device.css';
import screens from '../screens';
import { useAppState } from '../state/AppState';
import { BOOT_MS, MECHANICS_STYLE, SCREEN_MS } from '../mechanics';
import useMechanism from '../hooks/useMechanism';
import useKeyboardControls from '../hooks/useKeyboardControls';
import HeaderLogo from './HeaderLogo';
import Console from './Console';
import Readout from './Readout';
import ScreenBay from './ScreenBay';
import ControlPanel from './ControlPanel';

const KEY_PRESS_MS = 120;

// The physical device. Its parts stay put while screens change inside the bay.
function Device() {
  const { state, actions } = useAppState();
  const { shown: shownView, phase, settled } = useMechanism(state.view, {
    closeMs: SCREEN_MS,
    openMs: SCREEN_MS,
    bootMs: BOOT_MS,
    ready: screens[state.view].ready(state),
  });
  const [pressedKey, setPressedKey] = useState(null);

  const screen = screens[shownView];
  const ScreenComponent = screen.Component;

  // Keys go dead while the mechanism is moving
  const bindings = settled ? screen.controls(state, actions) : {};

  const showPress = useCallback((keyId) => setPressedKey(keyId), []);
  useKeyboardControls(bindings, showPress);

  useEffect(() => {
    if (pressedKey === null) return;
    const timer = setTimeout(() => setPressedKey(null), KEY_PRESS_MS);
    return () => clearTimeout(timer);
  }, [pressedKey]);

  return (
    <div className="device" style={MECHANICS_STYLE}>
      <div className="device-upper">
        <div className="device-top">
          <HeaderLogo />
          <Console />
        </div>
        <Readout {...screen.readout(state)} phase={phase} />
      </div>
      <ScreenBay phase={phase}>
        <ScreenComponent />
      </ScreenBay>
      <ControlPanel bindings={bindings} pressedKey={pressedKey} />
    </div>
  );
}

export default Device;
