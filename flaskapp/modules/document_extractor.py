import cv2
import numpy as np
from PIL import Image, ImageOps

class DocumentExtractor:
    def __init__(self, image_path, target_path):
        self.image_path = image_path
        self.target_path = target_path
        self.colour_image = None
        self.grey_image = None
        self.document_corners = None

    # Custom exception for if extractor failed to find the 4 corners of the document
    class DocumentCornerExtractionError(Exception):
        pass

    def load_image(self):
        """Helper method for retrieving image as numpy array"""
        image = Image.open(self.image_path)
        image = ImageOps.exif_transpose(image)
        self.colour_image = np.array(image)
        self.colour_image = cv2.cvtColor(self.colour_image, cv2.COLOR_RGB2BGR)

    def preprocess_image(self):
        """Convert image to greyscale and apply bilateral filter"""
        # We get better performance with custom non-standard greyscale conversion.
        grey_image = np.uint8(0.114 * self.colour_image[:, :, 2] + 0.587 * self.colour_image[:, :, 1] + 0.299 * self.colour_image[:, :, 0])
        d = max(9, min(grey_image.shape[:2]) // 60)
        self.grey_image = cv2.bilateralFilter(grey_image, d, d * 2, d * 2)

    def find_document_contours(self, lower_thresh, upper_thresholds):
        """Find candidate document edges in image"""
        edges = [cv2.Canny(self.grey_image, lower_thresh, upper_thresh) for upper_thresh in upper_thresholds]
        kernel = np.ones((5, 5), np.uint8)
        dilated_edges = [cv2.dilate(edge, kernel, iterations=1) for edge in edges]
        contours_list = [cv2.findContours(dilated_edge, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0] for dilated_edge in dilated_edges]

        candidate_contours = []
        for contours in contours_list:
            for contour in contours:
                perimeter = cv2.arcLength(contour, True)
                approx = cv2.approxPolyDP(contour, 0.02 * perimeter, True)
                if len(approx) == 4:
                    candidate_contours.append(approx)

        return candidate_contours

    def sort_corners(self, corners):
        """Sort corners into top-left, bottom-left, top-right, bottom-right order"""
        corners = sorted(corners, key=lambda corner: corner[0])
        top_corners = sorted(corners[:2], key=lambda corner: corner[1])
        bottom_corners = sorted(corners[2:], key=lambda corner: corner[1])
        return np.array((top_corners + bottom_corners), dtype=np.float32)

    def get_destination_points(self, corners):
        """Helper method for calculating destination points"""
        top_left_point = corners[0]
        avg_width, avg_height = self.calculate_average_dimensions(corners)

        new_top_right = top_left_point + np.array([avg_width, 0])
        new_bottom_left = top_left_point + np.array([0, avg_height])
        new_bottom_right = top_left_point + np.array([avg_width, avg_height])

        return np.array([top_left_point, new_bottom_left, new_top_right, new_bottom_right], dtype=np.float32)

    def calculate_average_dimensions(self, corners):
        """Helper method for calculating average width and height"""
        avg_width = int((np.linalg.norm(corners[2] - corners[0]) + np.linalg.norm(corners[3] - corners[1])) / 2)
        avg_height = int((np.linalg.norm(corners[1] - corners[0]) + np.linalg.norm(corners[3] - corners[2])) / 2)
        return avg_width, avg_height

    def apply_perspective_transform(self, original_corners, dst_corners):
        """Apply perspective transformation and crop image"""
        perspective_matrix = cv2.getPerspectiveTransform(original_corners, dst_corners)
        result_image = cv2.warpPerspective(self.colour_image, perspective_matrix, (self.colour_image.shape[1], self.colour_image.shape[0]))

        min_x = int(min(dst_corners[:, 0]))
        max_x = int(max(dst_corners[:, 0]))
        min_y = int(min(dst_corners[:, 1]))
        max_y = int(max(dst_corners[:, 1]))
        return result_image[min_y:max_y, min_x:max_x]

    def extract_document(self):
        """Main method to extract document"""
        self.load_image()
        self.preprocess_image()

        candidate_contours = self.find_document_contours(15, [25, 45, 65])

        if candidate_contours:
            document_contour = max(candidate_contours, key=cv2.contourArea)

            self.document_corners = np.squeeze(document_contour)
            self.document_corners = self.sort_corners(self.document_corners)

            dst_corners = self.get_destination_points(self.document_corners)
            cropped_image = self.apply_perspective_transform(self.document_corners, dst_corners)

            cv2.imwrite(self.target_path, cropped_image)
        else:
            raise self.DocumentCornerExtractionError(f"[Error] Could not get corners from image: {self.image_path}")
        
        return {
            "top_left": tuple(map(float, self.document_corners[0])),
            "bottom_left": tuple(map(float, self.document_corners[1])),
            "top_right": tuple(map(float, self.document_corners[2])),
            "bottom_right": tuple(map(float, self.document_corners[3]))
        }
    
    def reextract_document(self, json_document_corners):
        self.load_image()
        self.document_corners = self.sort_corners(np.array(json_document_corners, dtype=np.float32))
        dst_corners = self.get_destination_points(self.document_corners)
        cropped_image = self.apply_perspective_transform(self.document_corners, dst_corners)
        cv2.imwrite(self.target_path, cropped_image)
        return {
            "top_left": tuple(map(float, self.document_corners[0])),
            "bottom_left": tuple(map(float, self.document_corners[1])),
            "top_right": tuple(map(float, self.document_corners[2])),
            "bottom_right": tuple(map(float, self.document_corners[3]))
        }