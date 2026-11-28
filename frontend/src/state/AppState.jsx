import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import api from '../api';
import { useLog } from './LogContext';

export const PAGE_SIZE = 8;

const initialState = {
  view: 'overview', // 'overview' | 'project' | 'edit'
  projects: [],
  projectsLoading: true,
  page: 0,
  selectedProjectId: null,
  images: [],
  imagesLoading: false,
  imageIndex: 0,
  coordinates: [],
  imageVersion: 0, // bumped after re-extraction so images reload
  busy: false, // a re-extraction is in progress
};

export const pageCount = (projects) => Math.max(1, Math.ceil(projects.length / PAGE_SIZE));

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

function reducer(state, action) {
  switch (action.type) {
    case 'projectsLoaded':
      return {
        ...state,
        projects: action.projects,
        projectsLoading: false,
        page: clamp(state.page, 0, pageCount(action.projects) - 1),
      };
    case 'projectsFailed':
      return { ...state, projectsLoading: false };
    case 'selectProject':
      return {
        ...state,
        selectedProjectId: state.selectedProjectId === action.projectId ? null : action.projectId,
      };
    case 'clearSelection':
      return { ...state, selectedProjectId: null };
    case 'setPage':
      return { ...state, page: clamp(action.page, 0, pageCount(state.projects) - 1) };
    case 'openProject':
      return {
        ...state,
        view: 'project',
        selectedProjectId: action.projectId,
        images: [],
        imagesLoading: true,
        imageIndex: 0,
      };
    case 'imagesLoaded':
      return { ...state, images: action.images, imagesLoading: false };
    case 'imagesFailed':
      return { ...state, imagesLoading: false };
    case 'showImage':
      return { ...state, imageIndex: clamp(action.index, 0, state.images.length - 1) };
    case 'openEditor':
      return { ...state, view: 'edit', coordinates: [] };
    case 'setCoordinates':
      return {
        ...state,
        coordinates: typeof action.coordinates === 'function'
          ? action.coordinates(state.coordinates)
          : action.coordinates,
      };
    case 'closeEditor':
      return { ...state, view: 'project' };
    case 'extractionStarted':
      return { ...state, busy: true };
    case 'extractionFailed':
      return { ...state, busy: false };
    case 'extractionDone':
      return { ...state, busy: false, view: 'project', imageVersion: state.imageVersion + 1 };
    case 'backToOverview':
      return { ...state, view: 'overview' };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const addLog = useLog();

  // Async actions read the latest state through this ref
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  });

  // Ignores responses from a project that is no longer open
  const imagesRequestRef = useRef(0);

  // Fetches the project list on mount
  useEffect(() => {
    const controller = new AbortController();

    api.getProjects(controller.signal)
      .then((projects) => {
        projects.sort((a, b) => a.name.localeCompare(b.name));
        dispatch({ type: 'projectsLoaded', projects });
        addLog(`${projects.length} recent projects found.`);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error('Error fetching projects:', error);
        dispatch({ type: 'projectsFailed' });
        addLog('Error fetching projects.');
      });

    return () => controller.abort();
  }, [addLog]);

  const actions = useMemo(() => ({
    selectProject: (projectId) => dispatch({ type: 'selectProject', projectId }),
    clearSelection: () => dispatch({ type: 'clearSelection' }),
    setPage: (page) => dispatch({ type: 'setPage', page }),

    /**
     * Opens a project and loads its result images.
     * Defaults to the currently selected project.
     */
    async openProject(projectId = stateRef.current.selectedProjectId) {
      const project = stateRef.current.projects.find((p) => p.id === projectId);
      if (!project) return;

      const requestId = ++imagesRequestRef.current;
      dispatch({ type: 'openProject', projectId });
      addLog(`Viewing ${project.name}.`);

      try {
        const images = await api.getResultImages(projectId);
        if (requestId !== imagesRequestRef.current) return;
        dispatch({ type: 'imagesLoaded', images });
        addLog(`${images.length} images available.`);
      } catch (error) {
        if (requestId !== imagesRequestRef.current) return;
        console.error('Error fetching images:', error);
        dispatch({ type: 'imagesFailed' });
        addLog('Error fetching images.');
      }
    },

    showImage: (index) => dispatch({ type: 'showImage', index }),

    openEditor() {
      dispatch({ type: 'openEditor' });
      addLog('Drag the corners onto the page.');
    },

    setCoordinates: (coordinates) => dispatch({ type: 'setCoordinates', coordinates }),

    closeEditor() {
      dispatch({ type: 'closeEditor' });
      addLog('Changes discarded.');
    },

    /**
     * Submits the edited corners for the current image.
     * The server re-extracts it and rebuilds the output document.
     */
    async extract() {
      const { selectedProjectId, images, imageIndex, coordinates, busy } = stateRef.current;
      const image = images[imageIndex];
      if (busy || !image) return;

      dispatch({ type: 'extractionStarted' });
      addLog(`Submitted ${image.name} for re-extraction.`);

      try {
        await api.updateResultImage(selectedProjectId, image.name, coordinates);
        dispatch({ type: 'extractionDone' });
        addLog(`Extraction of ${image.name} complete.`);
      } catch (error) {
        console.error('Error updating coordinates:', error);
        dispatch({ type: 'extractionFailed' });
        addLog(`Extraction of ${image.name} failed.`);
      }
    },

    backToOverview: () => dispatch({ type: 'backToOverview' }),
  }), [addLog]);

  const value = useMemo(() => ({ state, actions }), [state, actions]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  return useContext(AppStateContext);
}
