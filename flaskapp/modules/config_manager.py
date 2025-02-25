import configparser
from modules.logger import log

class ConfigManager:
    def __init__(self, config_path):
        self.config_path = config_path
        self.config = self.load_config()

    def load_config(self):
        config = configparser.ConfigParser()
        if not config.read(self.config_path):
            log(f"Error: Configuration file not found at {self.config_path}")
            raise FileNotFoundError(f"Configuration file not found at {self.config_path}")
        try:
            return config
        except Exception as e:
            log(f"Error reading configuration: {e}")
            raise

    def get(self, section, option):
        return self.config.get(section, option)

    def getboolean(self, section, option):
        return self.config.getboolean(section, option)