from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from fastapi.responses import JSONResponse
import os
import shutil
from datetime import datetime
from ..watermark_engine import WatermarkEngine
from ..models import (
    EmbedResponse, ExtractResponse, 
    ComprehensiveReportResponse, RobustnessResult
)

router = APIRouter()

# WatermarkEngine instance
engine = WatermarkEngine()

@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    """
    Resim yükleme noktası
    """
    try:
        # Dosya uzantısını kontrol et
        allowed_extensions = ['.jpg', '.jpeg', '.png', '.bmp']
        file_ext = os.path.splitext(file.filename)[1].lower()
        
        if file_ext not in allowed_extensions:
            raise HTTPException(400, "Sadece JPG, PNG, BMP formatları desteklenir")
        
        # Benzersiz dosya adı oluştur
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{timestamp}_{file.filename}"
        filepath = os.path.join("uploads", filename)
        
        # Dosyayı kaydet
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        return JSONResponse({
            "success": True,
            "message": "Dosya başarıyla yüklendi",
            "filename": filename,
            "filepath": filepath,
            "url": f"/uploads/{filename}"
        })
        
    except Exception as e:
        raise HTTPException(500, f"Yükleme hatası: {str(e)}")


@router.post("/embed", response_model=EmbedResponse)
async def embed_watermark(
    filename: str = Form(...),
    secret_message: str = Form(...),
    use_segmentation: bool = Form(False)
):
    """
    Damga gömme noktası
    """
    try:
        input_path = os.path.join("uploads", filename)
        
        if not os.path.exists(input_path):
            raise HTTPException(404, "Resim bulunamadı")
        
        # Output dosya adı
        output_filename = f"watermarked_{filename}"
        output_path = os.path.join("outputs", output_filename)
        
        # Watermark göm
        result = engine.embed_watermark(
            input_path, 
            secret_message, 
            output_path,
            use_segmentation=use_segmentation
        )
        
        return EmbedResponse(
            success=True,
            message="Watermark başarıyla gömüldü",
            output_path=output_path,
            metrics=result,
            watermarked_image_url=f"/outputs/{output_filename}"
        )
        
    except Exception as e:
        raise HTTPException(500, f"Gömme hatası: {str(e)}")


@router.post("/extract", response_model=ExtractResponse)
async def extract_watermark(filename: str = Form(...)):
    """
    Damga çıkarma noktası
    """
    try:
        # Önce outputs klasöründe ara
        filepath = os.path.join("outputs", filename)
        
        # Bulunamazsa uploads klasöründe ara
        if not os.path.exists(filepath):
            filepath = os.path.join("uploads", filename)
        
        if not os.path.exists(filepath):
            raise HTTPException(404, "Resim bulunamadı")
        
        # Mesajı çıkar
        extracted = engine.extract_watermark(filepath)
        
        return ExtractResponse(
            success=True,
            extracted_message=extracted
        )
        
    except Exception as e:
        raise HTTPException(500, f"Çıkarma hatası: {str(e)}")


@router.post("/comprehensive-report", response_model=ComprehensiveReportResponse)
async def generate_comprehensive_report(
    filename: str = Form(...),
    secret_message: str = Form(...)
):
    """
    Kapsamlı analiz raporu oluşturur
    (FFT/DCT Karşılaştırması, Bit Düzlemi Analizi, Dayanıklılık Testleri)
    """
    try:
        input_path = os.path.join("uploads", filename)
        
        if not os.path.exists(input_path):
            raise HTTPException(404, "Resim bulunamadı")
        
        output_filename = f"report_{filename}"
        output_path = os.path.join("outputs", output_filename)
        
        # Kapsamlı rapor oluştur
        report = engine.generate_comprehensive_report(
            input_path,
            secret_message,
            output_path
        )
        
        # RobustnessResult modellerine dönüştür
        robustness_results = [
            RobustnessResult(**result) 
            for result in report['robustness_results']
        ]
        
        return ComprehensiveReportResponse(
            success=True,
            embed_metrics=report['embed_metrics'],
            robustness_results=robustness_results,
            summary=report['summary'],
            freq_comparison=report['freq_comparison'],
            bit_planes=report['bit_planes'],
            psnr_graph=report['psnr_graph'],
            robustness_graph=report['robustness_graph'],
            mask_visual=report['embed_metrics'].get('mask_visual')
        )
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(500, f"Rapor oluşturma hatası: {str(e)}")


@router.get("/bit-planes/{filename}")
async def get_bit_planes(filename: str):
    """
    Bit Düzlemi (Bit-Plane) analizi
    """
    try:
        filepath = os.path.join("uploads", filename)
        
        if not os.path.exists(filepath):
            raise HTTPException(404, "Resim bulunamadı")
        
        bit_planes = engine.bit_plane_slicing(filepath)
        
        return JSONResponse({
            "success": True,
            "bit_planes": bit_planes
        })
        
    except Exception as e:
        raise HTTPException(500, f"Bit plane hatası: {str(e)}")


@router.get("/frequency-comparison/{filename}")
async def get_frequency_comparison(filename: str):
    """
    FFT ve DCT Frekans karşılaştırması
    """
    try:
        filepath = os.path.join("uploads", filename)
        
        if not os.path.exists(filepath):
            raise HTTPException(404, "Resim bulunamadı")
        
        comparison = engine.frequency_domain_comparison(filepath)
        
        return JSONResponse({
            "success": True,
            "comparison_image": comparison
        })
        
    except Exception as e:
        raise HTTPException(500, f"Frekans analizi hatası: {str(e)}")


@router.delete("/clear-all")
async def clear_all_files():
    """
    Tüm yüklenen/işlenen dosyaları temizle (geliştirme için)
    """
    try:
        for folder in ["uploads", "outputs", "static"]:
            # static içindeki default dosyaları silmemeye dikkat edebiliriz ama 
            # şimdilik önceki mantığı koruyorum
            if os.path.exists(folder):
                for filename in os.listdir(folder):
                    if filename != ".gitkeep":
                        filepath = os.path.join(folder, filename)
                        if os.path.isfile(filepath):
                            os.remove(filepath)
        
        return JSONResponse({
            "success": True,
            "message": "Tüm dosyalar temizlendi"
        })
        
    except Exception as e:
        raise HTTPException(500, f"Temizleme hatası: {str(e)}")
