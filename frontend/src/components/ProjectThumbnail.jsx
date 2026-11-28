import React from 'react';
import '../styles/ProjectThumbnail.css';
import Led from './Led';
import Hatch from './Hatch';

// One slot of the overview. Without a project its hole stays sealed.
function ProjectThumbnail({ slot, text, image, isSelected, onClick, onDoubleClick }) {
    const empty = text === undefined;

    return (
        <div className={`project-thumbnail ${empty ? 'empty' : ''}`} style={{ '--i': slot }}>
            <div className="project-thumbnail-mount">
                <div className="project-thumbnail-label">
                    <Led on={isSelected} />
                    {!empty && <span className="text-pt print">{text}</span>}
                </div>
                <div className="button-pt-cutout">
                    {!empty && (
                        <button
                            className={`button-pt cap ${isSelected ? 'latched' : ''}`}
                            onClick={onClick}
                            onDoubleClick={onDoubleClick}
                            aria-pressed={isSelected}
                            title={text}
                            style={image ? { backgroundImage: `url(${image})` } : undefined}
                        />
                    )}
                    <Hatch sealed={empty} />
                </div>
            </div>
        </div>
    );
}

export default ProjectThumbnail;
