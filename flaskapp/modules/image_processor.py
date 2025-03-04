import os
from PIL import Image, ImageOps
from PyPDF2 import PdfMerger
from modules.logger import log
from modules.document_extractor import DocumentExtractor
from modules.meta_data_manager import MetaDataManager

class ImageProcessor:
    def __init__(self, root_directory, document_extracting):
        self.root_directory = root_directory
        self.document_extracting = document_extracting

    def process_images(self, identifier, unique_id, processing_method):
        path, image_name_root = self._get_path_and_name(identifier)
        meta_data_manager = MetaDataManager(unique_id, self.root_directory)

        if processing_method == "LEAVE_AS_IMAGES":
            self._process_images_leave_as_images(path, meta_data_manager)
        elif processing_method == "CREATE_PDFS":
            meta_data_manager.set_processing_method("CREATE_PDFS")
            self._process_images_create_pdfs(path, meta_data_manager, image_name_root)
        elif processing_method == "MERGE_PDFS":
            meta_data_manager.set_processing_method("MERGE_PDFS")
            self._process_images_merge_pdfs(path, meta_data_manager, image_name_root)
        else:
            log(f"Invalid processing method: {processing_method}")

    def _get_path_and_name(self, identifier):
        folders = identifier.split('/')
        path = os.path.join(self.root_directory, *folders[1:-1])
        image_name_root = folders[-1]
        return path, image_name_root

    def _process_images_leave_as_images(self, path, meta_data_manager):
        meta_data_manager.update_default_coordinates()
        meta_data_manager.copy_files_to_resulting()
        meta_data_manager.copy_files_to_destination(path)

    def _process_images_create_pdfs(self, path, meta_data_manager, image_name_root):
        if self.document_extracting:
            original_dir = meta_data_manager.get_originals_dir()
            resulting_dir = meta_data_manager.get_resulting_dir()

            image_files = [f for f in os.listdir(original_dir)]
            for image_file in image_files:
                image_path = os.path.join(original_dir, image_file)
                target_path = os.path.join(resulting_dir, image_file)

                try:
                    log(f"Extracting: {image_path}")
                    image_coordinates = DocumentExtractor(image_path, target_path).extract_document()
                    log(f"Successful Extracion of: {image_path}")
                except Exception as e:
                    log(f"Error Extracting: {image_path} Error: {e}")
                    image = Image.open(image_path)
                    image = ImageOps.exif_transpose(image)
                    width, height = image.size
                    image_coordinates = {
                        "top_left": (0, 0),
                        "bottom_left": (0, height),
                        "top_right": (width, 0),
                        "bottom_right": (width, height)
                    }

                meta_data_manager.update_coordinates(image_file, image_coordinates)
        else:
            meta_data_manager.update_default_coordinates()
            meta_data_manager.copy_files_to_resulting()
        
        meta_data_manager.copy_files_to_destination(path)

        image_files = [f for f in os.listdir(path) if f.startswith(image_name_root) and f.lower().endswith(".jpg")]
        for image_file in image_files:
            image_path = os.path.join(path, image_file)
            self.jpg_to_pdf(image_path)

    def _process_images_merge_pdfs(self, path, meta_data_manager, image_name_root):
        self._process_images_create_pdfs(path, meta_data_manager, image_name_root)
        log(f"Merging: {image_name_root}")
        merged_pdf_path = os.path.join(path, f"{image_name_root}.pdf")
        merger = PdfMerger()
        pdf_files = [f for f in os.listdir(path) if f.startswith(image_name_root) and f.lower().endswith(".pdf")]
        for pdf_file in pdf_files:
            pdf_file_path = os.path.join(path, pdf_file)
            merger.append(pdf_file_path)
        merger.write(merged_pdf_path)
        merger.close()
        for pdf_file in pdf_files:
            pdf_file_path = os.path.join(path, pdf_file)
            os.remove(pdf_file_path)

    def jpg_to_pdf(self, path):
        try:
            log(f"Converting: {path} to PDF")
            image = Image.open(path)
            image = ImageOps.exif_transpose(image)
            pdf_path = path.replace(".jpg", ".pdf")
            image.save(pdf_path, "PDF", resolution=100.0)
            os.remove(path)
        except Exception as e:
            log(f"Error converting {path} to PDF: {e}")

    def remerge_pdfs(self, path, image_name_root):
        image_files = [f for f in os.listdir(path) if f.startswith(image_name_root) and f.lower().endswith(".jpg")]
        for image_file in image_files:
            image_path = os.path.join(path, image_file)
            self.jpg_to_pdf(image_path)
            
        log(f"Merging: {image_name_root}")
        merged_pdf_path = os.path.join(path, f"{image_name_root}.pdf")
        merger = PdfMerger()
        pdf_files = [f for f in os.listdir(path) if f.startswith(image_name_root) and f.lower().endswith(".pdf")]
        for pdf_file in pdf_files:
            pdf_file_path = os.path.join(path, pdf_file)
            merger.append(pdf_file_path)
        merger.write(merged_pdf_path)
        merger.close()
        for pdf_file in pdf_files:
            pdf_file_path = os.path.join(path, pdf_file)
            os.remove(pdf_file_path)