import React, { useEffect, useState } from 'react';
import '../styles/Main.css';
import ProjectThumbnailOverview from './ProjectThumbnailOverview';
import ProjectView from './ProjectView';
import EditView from './EditView';

function Main({
  currentView,
  projects,
  selectedProjectId,
  onProjectSelect,
  currentImage,
  coordinates,
  setCoordinates,
  onEditingTheThumbnail,
  loading
}) {
  /**
   * Renders content based on `currentView`.
   * - Displays a loading screen if `loading` is true.
   * - Shows `ProjectThumbnailOverview` in overview mode.
   * - Shows `ProjectView` when a project is selected.
   * - Shows `EditView` in edit mode.
   * - Defaults to an error message if `currentView` is unexpected.
   */
  const renderContent = () => {
    if (loading) {
      return <div className="loading">Loading...</div>;
    }

    switch (currentView) {
      case "overview":
        return (
          <ProjectThumbnailOverview
            projects={projects}
            selectedProjectId={selectedProjectId}
            onProjectSelect={onProjectSelect}
          />
        );

      case "project":
        const selectedProject = projects.find(project => project.id === selectedProjectId);
        return (
          <ProjectView
            projectName={selectedProject.name}
            currentImage={currentImage}
          />
        );

      case "edit":
        return (
          <EditView
            selectedProjectId={selectedProjectId}
            currentImageName={currentImage.name}
            coordinates={coordinates}
            setCoordinates={setCoordinates}
            onEditingTheThumbnail={onEditingTheThumbnail}
          />
        );

      default:
        return <div>Oh no...</div>;
    }
  };

  return (
    <div className="main">
      {renderContent()}
    </div>
  );
}

export default Main;