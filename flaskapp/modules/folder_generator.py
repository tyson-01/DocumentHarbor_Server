import os

class FolderStructureGenerator:
    def __init__(self, root_directory):
        self.root_directory = root_directory

    def generate_structure(self):
        return self._generate_folder_structure(self.root_directory)

    def _generate_folder_structure(self, directory):
        folder_structure = {
            "name": os.path.basename(directory),
            "subFolders": []
        }
        for subdirectory in os.listdir(directory):
            subdirectory_path = os.path.join(directory, subdirectory)
            if os.path.isdir(subdirectory_path):
                subfolder_structure = self._generate_folder_structure(subdirectory_path)
                folder_structure["subFolders"].append(subfolder_structure)
        return folder_structure
