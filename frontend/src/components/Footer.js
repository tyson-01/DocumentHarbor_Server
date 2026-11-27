import React, { useContext } from 'react';
import LogContext from '../context/LogContext';
import '../styles/Footer.css';
import Button from './Button';

function Footer({ 
  currentView, 
  isProjectSelected,
  onNext,
  onPrev,
  onViewProject, 
  onGoToOverview,
  onEditImage,
  onQuitEdit,
  onExtractImage
}) {
  const { addLog } = useContext(LogContext);

  /**
   * Handles the Edit button click.
   * - If in 'overview' and a project is selected, transitions to the project view.
   * - If in 'project', transitions to the edit mode.
   */
  const handleEditClick = () => {
    if (currentView === 'overview' && isProjectSelected) {
      onViewProject();
    } else if (currentView === 'project') {
      onEditImage();
    } else {
      addLog("You must select a project to edit.")
    }
  };

  /**
   * Handles the Stop button click.
   * - If in 'project', goes back to the overview.
   * - If in 'edit', exits edit mode without saving changes.
   */
  const handleStopClick = () => {
    if (currentView === 'project') {
      onGoToOverview();
    } else if (currentView === 'edit') {
      onQuitEdit();
    }
  };

  /**
   * Handles the Prev button click.
   * - Only active in 'project' view to navigate to the previous image.
   */
  const handlePrevClick = () => {
    if (currentView === 'project') {
      onPrev();
    }
  };

  /**
   * Handles the Next button click.
   * - Only active in 'project' view to navigate to the next image.
   */
  const handleNextClick = () => {
    if (currentView === 'project') {
      onNext();
    }
  };

  /**
   * Handles the Extract button click.
   * - Only active in 'edit' mode to submit new extraction coordinates.
   */
  const handleExtractClick = () => {
    if (currentView === 'edit') {
      onExtractImage();
    }
  };

  return (
    <div className="footer">
      <Button text="Start" variant="brown" onClick={handleExtractClick}/>
      <Button text="Edit" variant="white" onClick={handleEditClick} />
      <Button text="Stop" variant="red" onClick={handleStopClick}/>
      <Button text="Prev" variant="green" onClick={handlePrevClick}/>
      <Button text="Next" variant="green" onClick={handleNextClick}/>
    </div>
  );
}

export default Footer;