import os
import json
from flask import jsonify
from modules.meta_data_manager import MetaDataManager
from modules.logger import log

class ImageUploader:
    def __init__(self, root_directory):
        self.root_directory = root_directory

    def upload_image(self, photo_name, unique_id, photo_data):
        if self._is_new_session(photo_name):
            self._generate_meta_data(photo_name, unique_id)

        try:
            self._save_image(photo_name, unique_id, photo_data)
            log(f"Received photo with name: {photo_name}")
            return jsonify({"status": "success"}), 200
        except Exception as e:
            log(f"Error uploading image: {e}")
            return jsonify({"status": "error"}), 500
    
    def _is_new_session(self, photo_name):
        return photo_name.rsplit('.', 1)[0].endswith("_1")
    
    def _generate_meta_data(self, photo_name, unique_id):
        id = unique_id
        path, name = os.path.split(photo_name)
        name = name.rsplit('_', 1)[0]
        process = "LEAVE_AS_IMAGES" # Default
        coordinates = {}

        metadata = {
            "id": id,
            "path": path,
            "name": name,
            "process": process,
            "coordinates": coordinates
        }

        metadata_dir = os.path.join(self.root_directory, ".app_data", id)
        os.makedirs(metadata_dir, exist_ok=True)

        os.makedirs(os.path.join(metadata_dir, "originals"), exist_ok=True)
        os.makedirs(os.path.join(metadata_dir, "resulting"), exist_ok=True)

        json_filename = os.path.join(metadata_dir, f"{id}.json")
        with open(json_filename, "w") as json_file:
            json.dump(metadata, json_file, indent=4)

    def _save_image(self, photo_name, unique_id, image_data):
        _, name = os.path.split(photo_name)
        MetaDataManager(unique_id, self.root_directory).save_original_file(name, image_data)