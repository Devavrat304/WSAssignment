from fastapi import APIRouter
from .. import schemas

router = APIRouter()

@router.post("/autocomplete")
def get_autocomplete(request: schemas.AutocompleteRequest):
    # Mocked suggestion logic
    suggestion = "print('Hello World')"
    
    # Simple rule-based suggestions
    code_snippet = request.code[:request.cursorPosition]
    
    if code_snippet.strip().endswith("def"):
        suggestion = " my_function():\n    pass"
    elif code_snippet.strip().endswith("import"):
        suggestion = " os"
    elif code_snippet.strip().endswith("class"):
        suggestion = " MyClass:\n    def __init__(self):\n        pass"
        
    return {"suggestion": suggestion}
