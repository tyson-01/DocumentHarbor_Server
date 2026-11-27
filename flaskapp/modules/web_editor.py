import os
import json
from modules.meta_data_manager import MetaDataManager
from modules.document_extractor import DocumentExtractor
from modules.image_processor import ImageProcessor

class WebEditor:
    def __init__(self, root_directory):
        self.root_directory = root_directory
        self.projects_dir = os.path.join(self.root_directory, ".app_data")

    def get_projects(self):
        projects = []
        for project_dir in os.listdir(self.projects_dir):
            mdm = MetaDataManager(project_dir, self.root_directory)
            name = mdm.get_project_name()

            projects.append({
                "id": project_dir,
                "name": name,
                "url": mdm.get_resulting_file(f"{name}_1.jpg")
            })
        return projects

    def get_result_images(self, project_id):
        mdm = MetaDataManager(project_id, self.root_directory)
        images = []
        for image in ImageProcessor.session_files(mdm.get_resulting_dir(), mdm.get_project_name(), "jpg"):
            images.append({
                "name": image,
                "url": mdm.get_resulting_file(image)
            })
        return images


    def get_predecessor_image(self, project_id, result_image_name):
        mdm = MetaDataManager(project_id, self.root_directory)
        return {
            "url": mdm.get_original_file(result_image_name),
            "coordinates": mdm.get_coordinates(result_image_name)
        }

    def update_result_image(self, project_id, result_image_name, new_coordinates):
        mdm = MetaDataManager(project_id, self.root_directory)
        original_dir = mdm.get_original_file(result_image_name)
        target_dir = mdm.get_resulting_file(result_image_name)

        sorted_coordinates = DocumentExtractor(original_dir, target_dir).reextract_document(new_coordinates)
        mdm.update_coordinates(result_image_name, sorted_coordinates)
        
        processing_method = mdm.get_processing_method()
        output_dir = os.path.join(os.path.dirname(self.root_directory), mdm.get_path())
        output_image_path = os.path.join(output_dir, result_image_name)
        if processing_method == "LEAVE_AS_IMAGES":
            mdm.copy_file_to_destination(result_image_name, output_dir)
        elif processing_method == "CREATE_PDFS":
            mdm.copy_file_to_destination(result_image_name, output_dir)
            ImageProcessor(self.root_directory, True).jpg_to_pdf(output_image_path)
        elif processing_method == "MERGE_PDFS":
            pdf_name = os.path.join(output_dir, f"{mdm.get_project_name()}.pdf")
            if os.path.isfile(pdf_name):
                os.remove(pdf_name)
            mdm.copy_files_to_destination(output_dir)
            ImageProcessor(self.root_directory, True).remerge_pdfs(output_dir, mdm.get_project_name())

        return mdm.get_resulting_file(result_image_name)
