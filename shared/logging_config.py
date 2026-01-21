import logging
import sys

def setup_logging(name: str = __name__, level: int = logging.INFO):
    """
    Modular logging configuration that can be used across services.
    """
    logger = logging.getLogger(name)
    
    # Only add handler if it doesn't have one to avoid duplicate logs
    if not logger.handlers:
        logger.setLevel(level)
        
        handler = logging.StreamHandler(sys.stdout)
        handler.setLevel(level)
        
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        handler.setFormatter(formatter)
        logger.addHandler(handler)
        
    return logger
