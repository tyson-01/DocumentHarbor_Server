import React, { useRef, useState } from 'react';
import '../styles/ProjectScreen.css';
import api from '../api';
import { useAppState } from '../state/AppState';
import { swapMs } from '../mechanics';
import useMechanism from '../hooks/useMechanism';
import useElementSize, { fitSize } from '../hooks/useElementSize';
import Well from './Well';

const SWAP_MS = swapMs(1);
const RISE_MS = SWAP_MS * 1.8;
const LETTER_ASPECT = 8.5 / 11;

function ProjectScreen() {
  const { state } = useAppState();
  const { images, imageIndex, imageVersion } = state;
  const areaRef = useRef(null);
  const area = useElementSize(areaRef);

  // Paging sinks the page, the well reshapes to the next one, then it rises
  const [loaded, setLoaded] = useState({ src: null, aspect: LETTER_ASPECT });
  const image = images[imageIndex];
  const src = image ? api.imageUrl(image.url, imageVersion) : null;
  const { shown, phase } = useMechanism(src, {
    closeMs: SWAP_MS,
    openMs: RISE_MS,
    ready: loaded.src === src,
  });

  const handleLoad = (event) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    const aspect = naturalWidth && naturalHeight ? naturalWidth / naturalHeight : LETTER_ASPECT;
    setLoaded({ src: event.currentTarget.getAttribute('src'), aspect });
  };

  const page = fitSize(Well.inner(area), loaded.aspect);

  return (
    <div className="project-screen swap" data-phase={phase} ref={areaRef}>
      <Well
        width={page.width}
        height={page.height}
        sealed={!image || loaded.src === null}
        caption={image ? '' : 'no images'}
        reshaping={phase === 'closed' || phase === 'opening'}
      >
        {shown && (
          <img
            className={`page-image cap ${loaded.src !== shown ? 'down' : ''}`}
            src={shown}
            alt=""
            onLoad={handleLoad}
            onError={handleLoad}
          />
        )}
      </Well>
    </div>
  );
}

export default ProjectScreen;
