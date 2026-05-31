import sys
from pathlib import Path

# Ensure the project root is in sys.path before pytest does its path manipulations
project_root = Path(__file__).parent.parent.absolute()
if str(project_root) not in sys.path:
    sys.path.insert(0, str(project_root))
