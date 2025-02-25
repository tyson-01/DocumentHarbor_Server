import cv2
import numpy as np
from PIL import Image, ImageOps

# Custom exception for if extractor failed to find the 4 corners of the document
class DocumentCornerExtractionError(Exception):
    pass

# Helper method for retrieving image as numpy array
def get_image_array(path):
    image = Image.open(path)
    image = ImageOps.exif_transpose(image)
    image = np.array(image)
    return cv2.cvtColor(image, cv2.COLOR_RGB2BGR)
    
# Convert image to greyscale and apply bilateral filter
def preprocess_image(colour_image):
    """
    Note on colour to greyscale:
    OpenCV uses (0.299*R + 0.587*G + 0.114*B) for greyscale conversion.
    Our image is in BGR but I seem to get better performance using RBG2GRAY.
    Putting more emphasis on the blue channel than the red. Worth exploring custom conversions.
    """
    grey_image = cv2.cvtColor(colour_image, cv2.COLOR_RGB2GRAY) # Incorrect RGB2GRAY instead of BGR2GRAY, on purpose
    d = max(9, min(grey_image.shape[:2]) // 60)
    return cv2.bilateralFilter(grey_image, d, d * 2, d * 2)

# Find candidate document edges in image
def find_document_contours(grey_image, lower_thresh, upper_thresholds):
    edges = [cv2.Canny(grey_image, lower_thresh, upper_thresh) for upper_thresh in upper_thresholds]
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

# Sorts the corners into top-left, bottom-left, top-right, bottom-right order
def sort_corners(corners):
    corners = sorted(corners, key=lambda corner: corner[0])
    top_corners = sorted(corners[:2], key=lambda corner: corner[1])
    bottom_corners = sorted(corners[2:], key=lambda corner: corner[1])
    return np.array((top_corners + bottom_corners), dtype=np.float32)

# Helper method for calculating euclidean distance between points
def calculate_average_dimensions(corners):
    # Calculate average width and height
    avg_width = int((np.linalg.norm(corners[2] - corners[0]) + np.linalg.norm(corners[3] - corners[1])) / 2)
    avg_height = int((np.linalg.norm(corners[1] - corners[0]) + np.linalg.norm(corners[3] - corners[2])) / 2)
    return avg_width, avg_height

# Helper method for calculating destination points
def get_destination_points(corners):
    top_left_point = corners[0]
    avg_width, avg_height = calculate_average_dimensions(corners)
    
    new_top_right = top_left_point + np.array([avg_width, 0])
    new_bottom_left = top_left_point + np.array([0, avg_height])
    new_bottom_right = top_left_point + np.array([avg_width, avg_height])

    return np.array([top_left_point, new_bottom_left, new_top_right, new_bottom_right], dtype=np.float32)

# Apply perspective transformation and crop image
def apply_perspective_transform(colour_image, original_corners, dst_corners):
    # Affine transformations
    perspective_matrix = cv2.getPerspectiveTransform(original_corners, dst_corners)
    result_image = cv2.warpPerspective(colour_image, perspective_matrix, (colour_image.shape[1], colour_image.shape[0]))
    
    # Crop image
    min_x = int(min(dst_corners[:, 0]))
    max_x = int(max(dst_corners[:, 0]))
    min_y = int(min(dst_corners[:, 1]))
    max_y = int(max(dst_corners[:, 1]))
    return result_image[min_y:max_y, min_x:max_x]

# Given a path to an image, this replaces it with extracted version
def extract_document(path):
    # Get image as numpy array
    colour_image = get_image_array(path)

    # Apply preprocessing to the image
    grey_image = preprocess_image(colour_image)

    # Find prominent borders in image
    candidate_contours = find_document_contours(grey_image, 15, [25, 45, 65])
    
    # If we have valid contours, select the one with the largest area
    if candidate_contours:
        document_contour = max(candidate_contours, key=cv2.contourArea)

        # Extract corners
        document_corners = np.squeeze(document_contour)
        document_corners = sort_corners(document_corners)
        
        # Calculate the destination corners
        dst_corners = get_destination_points(document_corners)

        # Generate final image and save
        cropped_image = apply_perspective_transform(colour_image, document_corners, dst_corners)
        cv2.imwrite(path, cropped_image)

    else:
        raise DocumentCornerExtractionError(f"[Error] Could not get corners from image: {path}")