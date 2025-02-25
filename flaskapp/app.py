import os
from flask import Flask, jsonify, request
from threading import Thread
from modules.config_manager import ConfigManager
from modules.folder_generator import FolderStructureGenerator
from modules.image_processor import ImageProcessor
from modules.image_uploader import ImageUploader
from modules.logger import log

class FlaskApp:
    def __init__(self, config_path):
        self.config_manager = ConfigManager(config_path)
        self.root_directory = self.config_manager.get("ServerConfig", "root_directory")
        self.document_extracting = self.config_manager.getboolean("ServerConfig", "document_extracting")

        self.folder_generator = FolderStructureGenerator(self.root_directory)
        self.image_processor = ImageProcessor(self.root_directory, self.document_extracting)
        self.image_uploader = ImageUploader(self.root_directory)

        self.app = Flask(__name__)
        self.init_routes()

    def init_routes(self):
        self.app.add_url_rule("/", "hello_world", self.hello_world)
        self.app.add_url_rule("/getFolderStructure", "get_folder_structure", self.get_folder_structure, methods=["GET"])
        self.app.add_url_rule("/uploadImage", "upload_image", self.upload_image, methods=["POST"])
        self.app.add_url_rule("/sendEndSignal", "send_end_signal", self.send_end_signal, methods=["POST"])

    def hello_world(self):
        return "Hello, World!"

    def get_folder_structure(self):
        folder_structure = self.folder_generator.generate_structure()
        return jsonify(folder_structure)

    def upload_image(self):
        photo_name = request.form.get("photoName")
        photo_data = request.files.get("file").read()
        return self.image_uploader.upload_image(photo_name, photo_data)

    def send_end_signal(self):
        try:
            json_payload = request.get_json()
            identifier = json_payload.get("identifier")
            processing_method = json_payload.get("processingMethod")
            log(f"Processing {identifier} via {processing_method}")
            thread = Thread(target=self.image_processor.process_images, args=(identifier, processing_method))
            thread.start()
            return "Success", 200
        except Exception as e:
            log(f"error: {e}")
            return "Failure", 500

    def run(self):
        self.app.run(host="0.0.0.0", port=5000, debug=True)


if __name__ == "__main__":
    config_path = os.path.join(os.path.dirname(__file__), "config", "config.ini")
    app = FlaskApp(config_path)
    app.run()