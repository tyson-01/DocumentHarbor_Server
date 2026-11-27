import os
import re
from PIL import Image, ImageOps
from pypdf import PdfWriter
from modules.logger import log
from modules.document_extractor import DocumentExtractor
from modules.meta_data_manager import MetaDataManager

class ImageProcessor:
    def __init__(self, root_directory, document_extracting):
        self.root_directory = root_directory
        self.document_extracting = document_extracting

    @staticmethod
    def session_files(directory, name_root, extension):
        """Get the session's <name_root>_<n>.<extension> files, sorted by page number"""
        pattern = re.compile(rf"^{re.escape(name_root)}_(\d+)\.{re.escape(extension)}$", re.IGNORECASE)
        pages = []
        for file_name in os.listdir(directory):
            match = pattern.match(file_name)
            if match:
                pages.append((int(match.group(1)), file_name))
        return [file_name for _, file_name in sorted(pages)]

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

            for image_file in self.session_files(original_dir, image_name_root, "jpg"):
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
        self._convert_session_jpgs_to_pdfs(path, image_name_root)

    def _process_images_merge_pdfs(self, path, meta_data_manager, image_name_root):
        self._process_images_create_pdfs(path, meta_data_manager, image_name_root)
        self._merge_session_pdfs(path, image_name_root)

    def _convert_session_jpgs_to_pdfs(self, path, image_name_root):
        for image_file in self.session_files(path, image_name_root, "jpg"):
            self.jpg_to_pdf(os.path.join(path, image_file))

    def _merge_session_pdfs(self, path, image_name_root):
        """Merge the session's pdfs into <name_root>.pdf and remove the individual pages"""
        log(f"Merging: {image_name_root}")
        merged_pdf_path = os.path.join(path, f"{image_name_root}.pdf")
        pdf_files = self.session_files(path, image_name_root, "pdf")
        merger = PdfWriter()
        for pdf_file in pdf_files:
            merger.append(os.path.join(path, pdf_file))
        merger.write(merged_pdf_path)
        merger.close()
        for pdf_file in pdf_files:
            os.remove(os.path.join(path, pdf_file))

    def jpg_to_pdf(self, path):
        try:
            log(f"Converting: {path} to PDF")
            image = Image.open(path)
            image = ImageOps.exif_transpose(image)
            pdf_path = os.path.splitext(path)[0] + ".pdf"
            image.save(pdf_path, "PDF", resolution=100.0)
            os.remove(path)
        except Exception as e:
            log(f"Error converting {path} to PDF: {e}")

    def remerge_pdfs(self, path, image_name_root):
        self._convert_session_jpgs_to_pdfs(path, image_name_root)
        self._merge_session_pdfs(path, image_name_root)
