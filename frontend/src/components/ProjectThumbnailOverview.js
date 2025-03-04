import React from 'react';
import '../styles/ProjectThumbnailOverview.css';
import ProjectThumbnail from './ProjectThumbnail';

function ProjectThumbnailOverview({ projects, selectedProjectId, onProjectSelect }) {
  // Handle case where there are no projects
  if (!projects || projects.length === 0) {
    return <div className="no-projects">No projects available</div>;
  }

  return (
    <div className="project-thumbnail-overview">
      <div className="thumbnails-grid">
        {projects.map(project => {
          return (
          <ProjectThumbnail
            key={project.id}
            id={project.id}
            text={project.name}
            image={`http://localhost:5000/projects/images/${encodeURIComponent(project.url)}`}
            isSelected={project.id === selectedProjectId}
            onClick={() => onProjectSelect(project.id)}
          />
        )
})}
      </div>
    </div>
  );
}

export default ProjectThumbnailOverview;