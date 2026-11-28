import OverviewScreen from './components/OverviewScreen';
import ProjectScreen from './components/ProjectScreen';
import EditScreen from './components/EditScreen';
import { pageCount } from './state/AppState';

/**
 * Each screen declares what the device keys do while it is shown
 * ({ legend, onPress }, or nothing for a dead key), what the readout says,
 * and when it is ready for the bay to open.
 */
const screens = {
  overview: {
    Component: OverviewScreen,
    ready: (state) => !state.projectsLoading,
    controls(state, actions) {
      const pages = pageCount(state.projects);
      const selected = state.selectedProjectId !== null;
      return {
        edit: selected ? { legend: 'open', onPress: () => actions.openProject() } : undefined,
        stop: selected ? { legend: 'clear', onPress: actions.clearSelection } : undefined,
        prev: state.page > 0 ? { legend: 'page', onPress: () => actions.setPage(state.page - 1) } : undefined,
        next: state.page < pages - 1 ? { legend: 'page', onPress: () => actions.setPage(state.page + 1) } : undefined,
      };
    },
    readout(state) {
      const selected = state.projects.find((p) => p.id === state.selectedProjectId);
      return {
        mode: 'projects',
        title: selected?.name ?? '',
        counter: `${state.page + 1}/${pageCount(state.projects)}`,
      };
    },
  },

  project: {
    Component: ProjectScreen,
    ready: (state) => !state.imagesLoading,
    controls(state, actions) {
      const { images, imageIndex, imagesLoading } = state;
      return {
        edit: images.length > 0 ? { legend: 'crop', onPress: actions.openEditor } : undefined,
        stop: { legend: 'back', onPress: actions.backToOverview },
        prev: imageIndex > 0 ? { legend: 'image', onPress: () => actions.showImage(imageIndex - 1) } : undefined,
        next: !imagesLoading && imageIndex < images.length - 1
          ? { legend: 'image', onPress: () => actions.showImage(imageIndex + 1) }
          : undefined,
      };
    },
    readout(state) {
      const project = state.projects.find((p) => p.id === state.selectedProjectId);
      return {
        mode: 'images',
        title: project?.name ?? '',
        counter: state.images.length ? `${state.imageIndex + 1}/${state.images.length}` : '0/0',
      };
    },
  },

  edit: {
    Component: EditScreen,
    ready: () => true,
    controls(state, actions) {
      const ready = state.coordinates.length === 4 && !state.busy;
      return {
        start: ready ? { legend: 'extract', onPress: actions.extract } : undefined,
        stop: !state.busy ? { legend: 'cancel', onPress: actions.closeEditor } : undefined,
      };
    },
    readout(state) {
      return {
        mode: state.busy ? 'working' : 'crop',
        title: state.images[state.imageIndex]?.name ?? '',
        counter: `${state.imageIndex + 1}/${state.images.length}`,
      };
    },
  },
};

export default screens;
