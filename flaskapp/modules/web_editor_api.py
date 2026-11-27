import os
from flask import jsonify, request, send_file, abort
from modules.web_editor import WebEditor

class WebEditorAPI:
    def __init__(self, app, root_directory):
        self.app = app
        self.root_directory = root_directory
        self.web_editor = WebEditor(self.root_directory)

    def init_routes(self):
        self.app.add_url_rule("/projects", "get_projects", self.get_projects, methods=["GET"])
        self.app.add_url_rule("/projects/<string:project_id>/result_images", "get_result_images", self.get_result_images, methods=["GET"])
        self.app.add_url_rule("/projects/<string:project_id>/<string:image_name>/predecessor_image", "get_predecessor_image", self.get_predecessor_image, methods=["GET"])
        self.app.add_url_rule("/projects/<string:project_id>/<string:image_name>/update_result_image", "update_result_image", self.update_result_image, methods=["POST"])
        self.app.add_url_rule("/projects/images/<path:path>", "serve_image", self.serve_image, methods=["GET"])

    def get_projects(self):
        return self.web_editor.get_projects()

    def get_result_images(self, project_id):
        return self.web_editor.get_result_images(project_id)

    def get_predecessor_image(self, project_id, image_name):
        temp = self.web_editor.get_predecessor_image(project_id, image_name)
        print(temp)
        return temp
    
    def update_result_image(self, project_id, image_name):
        #return self.web_editor.update_result_image(project_id, image_name, coordinates)
        data = request.get_json()
        coordinates = data.get("coordinates")
        print(project_id, " | ", image_name, " | ", coordinates)
        return self.web_editor.update_result_image(project_id, image_name, coordinates)
    
    def serve_image(self, path):
        # Flask drops the leading "/" of absolute linux paths
        if not os.path.isabs(path):
            path = os.sep + path

        # Only serve files inside the root directory
        real_path = os.path.realpath(path)
        real_root = os.path.realpath(self.root_directory)
        if os.path.commonpath([real_path, real_root]) != real_root:
            abort(403)
        if not os.path.isfile(real_path):
            abort(404)

        response = send_file(real_path)
        response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
        return response