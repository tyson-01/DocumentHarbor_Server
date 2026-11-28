import React from 'react';
import '../styles/OverviewScreen.css';
import api from '../api';
import { PAGE_SIZE, useAppState } from '../state/AppState';
import { swapMs } from '../mechanics';
import useMechanism from '../hooks/useMechanism';
import ProjectThumbnail from './ProjectThumbnail';

const SWAP_MS = swapMs(PAGE_SIZE);
const SLOTS = [...Array(PAGE_SIZE).keys()];

function OverviewScreen() {
  const { state, actions } = useAppState();
  const { projects, projectsLoading, page, selectedProjectId, imageVersion } = state;

  // Turning the page sinks the caps and raises the next page's
  const { shown: shownPage, phase } = useMechanism(page, { closeMs: SWAP_MS, openMs: SWAP_MS });

  if (!projectsLoading && projects.length === 0) {
    return <p className="screen-message print">no projects yet</p>;
  }

  const visibleProjects = projects.slice(shownPage * PAGE_SIZE, (shownPage + 1) * PAGE_SIZE);

  return (
    <div className="overview-grid swap" data-phase={phase}>
      {SLOTS.map((slot) => {
        const project = visibleProjects[slot];
        return project ? (
          <ProjectThumbnail
            key={slot}
            slot={slot}
            text={project.name}
            image={project.url ? api.imageUrl(project.url, imageVersion) : null}
            isSelected={project.id === selectedProjectId}
            onClick={() => actions.selectProject(project.id)}
            onDoubleClick={() => actions.openProject(project.id)}
          />
        ) : (
          <ProjectThumbnail key={slot} slot={slot} />
        );
      })}
    </div>
  );
}

export default OverviewScreen;
