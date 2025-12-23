from pydantic import BaseModel
from typing import List, Optional

class EmbedRequest(BaseModel):
    secret_message: str
    use_segmentation: bool = True

class EmbedResponse(BaseModel):
    success: bool
    message: str
    output_path: str
    metrics: dict
    watermarked_image_url: str

class ExtractResponse(BaseModel):
    success: bool
    extracted_message: str

class RobustnessResult(BaseModel):
    attack_type: str
    original: str
    extracted: str
    ber: float
    accuracy: float
    recoverable: bool

class ComprehensiveReportResponse(BaseModel):
    success: bool
    embed_metrics: dict
    robustness_results: List[RobustnessResult]
    summary: dict
    freq_comparison: str  # base64
    bit_planes: List[str]  # base64 list
    psnr_graph: str  # base64
    robustness_graph: str  # base64
    mask_visual: Optional[str] = None  # base64