import os
from flask import jsonify
from modules.logger import log

class ImageUploader:
    def __init__(self, root_directory):
        self.root_directory = root_directory

    def upload_image(self, photo_name, photo_data):
        try:
            self._save_image(photo_name, photo_data)
            log(f"Received photo with name: {photo_name}")
            return jsonify({"status": "success"}), 200
        except Exception as e:
            log(f"Error uploading image: {e}")
            return jsonify({"status": "error"}), 500

    def _save_image(self, photo_name, image_data):
        folders = photo_name.split('/')
        image_path = os.path.join(self.root_directory, *folders[1:])
        os.makedirs(os.path.dirname(image_path), exist_ok=True)
        with open(image_path, 'wb') as image_file:
            image_file.write(image_data)
