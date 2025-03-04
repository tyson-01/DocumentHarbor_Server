import os
import json
import shutil
from PIL import Image, ImageOps
from modules.logger import log

class MetaDataManager:
    def __init__(self, unique_id, root_directory):
        self.unique_id = unique_id
        self.root_directory = root_directory
        self.metadata_dir = os.path.join(self.root_directory, ".app_data", unique_id)
        self.originals_dir = os.path.join(self.metadata_dir, "originals")
        self.resulting_dir = os.path.join(self.metadata_dir, "resulting")
        self.metadata_file = os.path.join(self.metadata_dir, f"{unique_id}.json")

    def _load_metadata(self):
        """Load the metadata from the JSON file."""
        if os.path.exists(self.metadata_file):
            with open(self.metadata_file, 'r') as json_file:
                return json.load(json_file)
        return {}

    def _save_metadata(self, metadata):
        """Save the metadata to the JSON file."""
        with open(self.metadata_file, 'w') as json_file:
            json.dump(metadata, json_file, indent=4)

    def get_metadata(self):
        """Get all the metadata."""
        return self._load_metadata()

    def update_metadata(self, new_metadata):
        """Update the metadata."""
        metadata = self._load_metadata()
        metadata.update(new_metadata)
        self._save_metadata(metadata)
    
    def get_processing_method(self):
        return self.get_metadata()["process"]

    def set_processing_method(self, method):
        metadata = self._load_metadata()
        metadata["process"] = method
        self._save_metadata(metadata)
    
    def get_path(self):
        return self._load_metadata()["path"]
    
    def get_originals_dir(self):
        return self.originals_dir
    
    def get_resulting_dir(self):
        return self.resulting_dir

    def get_original_file(self, file_name):
        """Get the original file from the 'originals' folder."""
        original_file_path = os.path.join(self.originals_dir, file_name)
        if os.path.exists(original_file_path):
            return original_file_path
        return None

    def save_original_file(self, file_name, file_data):
        """Save a file to the 'originals' folder."""
        file_path = os.path.join(self.originals_dir, file_name)
        with open(file_path, 'wb') as file:
            file.write(file_data)
        log(f"Original file saved: {file_name}")

    def get_resulting_file(self, file_name):
        """Get the resulting file from the 'resulting' folder."""
        resulting_file_path = os.path.join(self.resulting_dir, file_name)
        if os.path.exists(resulting_file_path):
            return resulting_file_path
        return None

    def save_resulting_file(self, file_name, file_data):
        """Save a file to the 'resulting' folder."""
        file_path = os.path.join(self.resulting_dir, file_name)
        with open(file_path, 'wb') as file:
            file.write(file_data)
        log(f"Resulting file saved: {file_name}")

    def delete_file(self, file_name, folder='originals'):
        """Delete a file from either the 'originals' or 'resulting' folder."""
        folder_path = self.originals_dir if folder == 'originals' else self.resulting_dir
        file_path = os.path.join(folder_path, file_name)
        if os.path.exists(file_path):
            os.remove(file_path)
            log(f"Deleted file: {file_name} from {folder}")
        else:
            log(f"File not found: {file_name} in {folder}")

    def _extract_image_default_coordinates(self, image_path):
        """Extract top-left, bottom-left, top-right, and bottom-right coordinates of the image."""
        try:
            image = Image.open(image_path)
            image = ImageOps.exif_transpose(image)
            width, height = image.size
            coordinates = {
                "top_left": (0, 0),
                "bottom_left": (0, height),
                "top_right": (width, 0),
                "bottom_right": (width, height)
            }
            return coordinates
        except Exception as e:
            log(f"Error extracting coordinates from {image_path}: {e}")
            return None

    def update_default_coordinates(self):
        """Set default coordinates metadata for all images in the 'originals' folder."""
        metadata = self._load_metadata()
        coordinates = metadata.get("coordinates", {})

        # Loop through all files in the originals folder
        for file_name in os.listdir(self.originals_dir):
            if file_name.lower().endswith((".jpg", ".jpeg", ".png")):
                file_path = os.path.join(self.originals_dir, file_name)
                coords = self._extract_image_default_coordinates(file_path)
                if coords:
                    coordinates[file_name] = [coords["top_left"], coords["bottom_left"], coords["top_right"], coords["bottom_right"]]

        # Update the coordinates in the metadata
        metadata["coordinates"] = coordinates
        self._save_metadata(metadata)

    def get_project_name(self):
        return self._load_metadata()["name"]

    def get_coordinates(self, file_name):
        """Get the coordinate metadata for a specific file"""
        metadata = self._load_metadata()
        return metadata["coordinates"][file_name]
    
    def update_coordinates(self, file_name, new_coordinates):
        """Update the coordinates metadata for a specific file."""
        metadata = self._load_metadata()
        coordinates = metadata.get("coordinates", {})

        coordinates[file_name] = [
            new_coordinates["top_left"],
            new_coordinates["bottom_left"],
            new_coordinates["top_right"],
            new_coordinates["bottom_right"],
        ]

        metadata["coordinates"] = coordinates
        self._save_metadata(metadata)

    def copy_files_to_resulting(self):
        """Copy all files from the 'originals' folder to the 'resulting' folder."""
        try:
            # Loop through all files in the originals folder
            for file_name in os.listdir(self.originals_dir):
                # Build the path to the original and resulting files
                original_file_path = os.path.join(self.originals_dir, file_name)
                resulting_file_path = os.path.join(self.resulting_dir, file_name)

                # Check if it's a file and not a directory
                if os.path.isfile(original_file_path):
                    # Copy the file to the resulting directory
                    shutil.copy2(original_file_path, resulting_file_path)
        except Exception as e:
            log(f"Error copying files from 'originals' to 'resulting': {e}")

    def copy_files_to_destination(self, destination_path):
        """Copy all files from the 'resulting' folder to the specified destination path."""
        try:
            # Ensure the destination directory exists
            os.makedirs(destination_path, exist_ok=True)

            # Loop through all files in the resulting folder
            for file_name in os.listdir(self.resulting_dir):
                # Build the path to the resulting and destination files
                resulting_file_path = os.path.join(self.resulting_dir, file_name)
                destination_file_path = os.path.join(destination_path, file_name)

                # Check if it's a file and not a directory
                if os.path.isfile(resulting_file_path):
                    # Copy the file to the destination directory
                    shutil.copy2(resulting_file_path, destination_file_path)
        except Exception as e:
            log(f"Error copying files from 'resulting' to destination: {e}")

    def copy_file_to_destination(self, file_name, destination_path):
        """Copy a single file from the 'resulting' folder to the specified destination path, ensuring the destination exists."""
        try:
            # Ensure the destination directory exists
            os.makedirs(destination_path, exist_ok=True)

            # Construct the full paths
            resulting_file_path = os.path.join(self.resulting_dir, file_name)
            destination_file_path = os.path.join(destination_path, file_name)

            # Check if the file exists before copying
            if os.path.isfile(resulting_file_path):
                shutil.copy2(resulting_file_path, destination_file_path)
            else:
                log(f"File not found: {resulting_file_path}")

        except Exception as e:
            log(f"Error copying file '{file_name}' to destination: {e}")