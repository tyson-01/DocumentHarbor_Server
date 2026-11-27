import React, { useState, useEffect, useContext } from 'react';
import '../styles/PhysicalContainer.css';
import Header from './Header';
import Main from './Main';
import Footer from './Footer';
import LogContext from '../context/LogContext';

function PhysicalContainer() {
  const { addLog } = useContext(LogContext);

  // Manages the current view state: 'overview', 'project', or 'edit'
  const [currentView, setCurrentView] = useState('overview')

  // Stores the list of available projects retrieved from the API
  const [projects, setProjects] = useState([]);

  // Stores the ID of the currently selected project, or null if none is selected
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  // Holds the list of images for the selected project
  const [images, setImages] = useState([])

  // Tracks the index of the currently viewed image in the project
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  // Stores coordinate points for editing an image
  const [coordinates, setCoordinates] = useState([]);

  // Tracks whether the thumbnail was modified, triggering a reload after edits
  const [wasTheThumbnailEdited, setWasTheThumbnailEdited] = useState(false);

  // Tracks whether data is being loaded (projects, images, etc.)
  const [loading, setLoading] = useState(true);

  // Fetches the project list on component mount
  useEffect(() => {
    fetchProjects();
  }, []);

  /**
   * Fetches the list of projects from the API and updates state.
   * Called once on mount.
   */
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/projects");
      if (!response.ok) throw new Error("Network response was not ok");
      
      const data = await response.json();
      setProjects(data);

      addLog(`${data.length} recent projects found.`)
    } catch (error) {
      console.error("Error fetching projects:", error);
      addLog("Error fetching projects.")
    } finally {
      setLoading(false);
    }
  };

  /**
   * Toggles the selection of a project in the overview.
   * If clicking the currently selected project, it deselects it.
   * @param {number} projectId - The ID of the selected project
   */
  const handleProjectSelect = (projectId) => {
    setSelectedProjectId(prev => (prev === projectId ? null : projectId));
  };

  /**
   * Fetches images for the selected project from the API.
   * Only called when entering 'project' view.
   * @param {number} projectId - The ID of the selected project
   */
  const fetchImages = async (projectId) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/projects/${projectId}/result_images`);
      if (!response.ok) throw new Error("Network response was not ok");

      const data = await response.json();
      setImages(data || []);
      setCurrentImageIndex(0);
      addLog(`${data.length} images available.`)
    } catch (error) {
      console.error("Error fetching images:", error);
    } finally {
      setLoading(false);
    }
  };

  // Advances to the next image in the project (if possible)
  const handleNext = () => {
    setCurrentImageIndex(prev => (prev < images.length - 1 ? prev + 1 : prev));
  };

  // Goes back to the previous image in the project (if possible)
  const handlePrev = () => {
    setCurrentImageIndex(prev => (prev > 0 ? prev - 1 : prev));
  };

  /**
   * Switches to the 'project' view and loads the selected project's images.
   * Called when clicking a project in overview.
   */
  const viewSelectedProject = () => {
    if (selectedProjectId) {
      const projectName = projects.find(project => project.id === selectedProjectId).name;
      addLog(`Viewing ${projectName}`);
      
      fetchImages(selectedProjectId);
      setCurrentView('project');
    }
  };

  /**
   * Returns to the overview, resetting project and image states.
   * If a thumbnail was edited, forces a page refresh to reflect changes.
   */
  const goToOverview = () => {
    setSelectedProjectId(null);
    setCurrentImageIndex(0);
    setImages([]);
    setCoordinates([]);
    setCurrentView('overview');

    if (wasTheThumbnailEdited) {
      setWasTheThumbnailEdited(false);
      window.location.reload(true); // Forces a hard reload
    }
  };

  // Switches to the 'edit' view for modifying the current image
  const editImage = () => {
    setCurrentView('edit');
  };

  // Exits edit mode without saving changes
  const quitEdit = () => {
    addLog("Changes discarded");
    setCoordinates([]);
    setCurrentView('project');
  };

  /**
   * Submits updated coordinates for the current image to the API.
   * If successful, resets coordinates and returns to 'project' view.
   */
  const submitNewCoordinates = async () => {
    try {
      const imageName = images[currentImageIndex].name;
      addLog(`Submitted ${imageName} for re-extraction.`)

      // Note we don't actually need the response, this is just for debugging
      const response = await fetch(`http://localhost:5000/projects/${selectedProjectId}/${imageName}/update_result_image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coordinates }),
      });

      if (response.ok) {
        addLog(`Extraction of ${imageName} complete.`);

        setCoordinates([]);
        setCurrentView('project');
      } else {
        console.error('Error updating coordinates, backend issue');
        addLog(`Extraction of ${imageName} failed.`);
      }
    } catch (error) {
      console.error('Network error:', error);
      addLog(`Extraction failed due to network error.`);
    }
  };

  return (
    <div className="physical-container">
      <Header />
      <Main
        currentView={currentView}
        projects={projects}
        selectedProjectId={selectedProjectId}
        onProjectSelect={handleProjectSelect}
        currentImage={images[currentImageIndex]}
        coordinates={coordinates}
        setCoordinates={setCoordinates}
        onEditingTheThumbnail={setWasTheThumbnailEdited}
        loading={loading}
      />
      <Footer
        currentView={currentView}
        isProjectSelected={selectedProjectId !== null}
        onNext={handleNext}
        onPrev={handlePrev}
        onViewProject={viewSelectedProject}
        onGoToOverview={goToOverview}
        onEditImage={editImage}
        onQuitEdit={quitEdit}
        onExtractImage={submitNewCoordinates}
      />
    </div>
  );
}

export default PhysicalContainer;
