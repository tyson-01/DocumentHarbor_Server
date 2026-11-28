import React, { useEffect, useState } from 'react';
import { useLogState } from '../state/LogContext';
import '../styles/Console.css';

const TYPING_MS = 20;

const Console = () => {
  const { lines, queue, commitLog } = useLogState();
  const current = queue[0];
  const [typed, setTyped] = useState('');

  // Types out the oldest queued log one character at a time, then commits it
  useEffect(() => {
    if (!current) return;

    let length = 0;
    setTyped('');
    const timer = setInterval(() => {
      length++;
      setTyped(current.text.slice(0, length));
      if (length >= current.text.length) {
        clearInterval(timer);
        commitLog();
      }
    }, TYPING_MS);

    return () => clearInterval(timer);
  }, [current, commitLog]);

  return (
    <div className="log-console">
      {lines.map((line) => (
        <div key={line.id} className="console-line">{`> ${line.text}`}</div>
      ))}
      <div className="console-line">
        {current ? `> ${typed}` : '>'}
        <span className="console-cursor" />
      </div>
    </div>
  );
};

export default Console;
