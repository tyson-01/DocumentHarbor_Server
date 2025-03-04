import React from 'react';
import '../styles/ProjectThumbnail.css';

function ProjectThumbnail({ id, text, image, isSelected, onClick }) {
    return (
        <div className="project-thumbnail">
            <div className={`status-light ${isSelected ? "active" : ""}`} />
            <span className="text-pt">{text}</span>
            <div className="button-pt-cutout">
                <button
                    className="button-pt"
                    onClick={onClick}
                    style={{ backgroundImage: `url(${image})` }}
                />
            </div>
        </div>
    );
}

export default ProjectThumbnail;