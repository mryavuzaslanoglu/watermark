import cv2
import numpy as np
import math
import matplotlib.pyplot as plt
import base64
from io import BytesIO

# Matplotlib'in sunucuda hata vermemesi için backend ayarı
plt.switch_backend('Agg')

class WatermarkEngine:
    def __init__(self):
        self.block_size = 8
        self.default_P = 20  

    def str_to_binary(self, message):
        return ''.join(format(ord(c), '08b') for c in message)

    def binary_to_str(self, binary_data):
        message = ""
        for i in range(0, len(binary_data), 8):
            byte = binary_data[i:i+8]
            if len(byte) < 8: break
            try:
                message += chr(int(byte, 2))
            except:
                message += "?"
        return message

    def calculate_dynamic_p(self, block):
        """
        İstatistiksel Analiz / Varyans
        """
        variance = np.var(block)
        if variance < 50: return 30
        elif variance < 500: return 50
        else: return 80

    def generate_histogram(self, image, title="Histogram"):
        """
        Histogram Analizi (Thread-Safe)
        """
        fig, ax = plt.subplots(figsize=(6, 4))
        
        if len(image.shape) == 3:
            colors = ('b', 'g', 'r')
            for i, color in enumerate(colors):
                hist = cv2.calcHist([image], [i], None, [256], [0, 256])
                ax.plot(hist, color=color)
        else:
            hist = cv2.calcHist([image], [0], None, [256], [0, 256])
            ax.plot(hist, color='black')
            
        ax.set_title(title)
        ax.set_xlim([0, 256])
        
        buf = BytesIO()
        fig.savefig(buf, format='png')
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode('utf-8')
        plt.close(fig)
        return img_base64

    def bit_plane_slicing(self, image_path):
        """
        Bit Düzlemi Dilimleme (Bit Plane Slicing)
        """
        img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        planes_base64 = []
        
        for i in range(8):
            plane = (img >> i) & 1
            plane_display = plane * 255
            
            _, buffer = cv2.imencode('.png', plane_display)
            img_str = base64.b64encode(buffer).decode('utf-8')
            planes_base64.append(img_str)
            
        return planes_base64

    def create_embedding_mask(self, image):
        """
        Kenar Tespiti (Canny) ve Bölütleme
        Sadece karmaşık (high-variance) bölgelere veri gömeriz.
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Canny Kenar Tespiti
        edges = cv2.Canny(gray, 50, 150)
        
        # Kenarları genişlet (8x8 blok boyutunda)
        kernel = np.ones((8, 8), np.uint8)
        mask = cv2.dilate(edges, kernel, iterations=2)
        
        # Varyans haritası oluştur
        variance_map = np.zeros_like(gray, dtype=np.float32)
        for i in range(0, gray.shape[0], 8):
            for j in range(0, gray.shape[1], 8):
                block = gray[i:i+8, j:j+8]
                if block.shape == (8, 8):
                    var = np.var(block)
                    variance_map[i:i+8, j:j+8] = var
        
        # Yüksek varyanslı bölgeleri maskele
        _, var_mask = cv2.threshold(variance_map, 200, 255, cv2.THRESH_BINARY)
        
        # İki maskeyi birleştir
        final_mask = cv2.bitwise_or(mask, var_mask.astype(np.uint8))
        
        # Görselleştirme için kaydet
        _, buffer = cv2.imencode('.png', final_mask)
        mask_base64 = base64.b64encode(buffer).decode('utf-8')
        
        return final_mask, mask_base64

    def frequency_domain_comparison(self, image_path):
        """
        Frekans Alanı Dönüşümleri (FFT vs DCT)
        """
        img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        
        # FFT Analizi
        f_fft = np.fft.fft2(img)
        fshift = np.fft.fftshift(f_fft)
        magnitude_fft = 20 * np.log(np.abs(fshift) + 1)
        
        # DCT Analizi (Tüm resme uygula)
        dct_full = cv2.dct(np.float32(img))
        magnitude_dct = 20 * np.log(np.abs(dct_full) + 1)
        
        # Görselleştir (Thread-Safe)
        fig, axes = plt.subplots(1, 2, figsize=(12, 5))
        
        axes[0].imshow(magnitude_fft, cmap='hot')
        axes[0].set_title('FFT Spektrumu (Merkez odaklı)')
        axes[0].axis('off')
        
        axes[1].imshow(magnitude_dct, cmap='hot')
        axes[1].set_title('DCT Spektrumu (Sol-üst odaklı)')
        axes[1].axis('off')
        
        buf = BytesIO()
        fig.savefig(buf, format='png', bbox_inches='tight')
        buf.seek(0)
        plt.close(fig)
        return base64.b64encode(buf.read()).decode('utf-8')

    def apply_attacks(self, image_path):
        """
        Görüntü İyileştirme ve Dayanıklılık (Robustness)
        """
        img = cv2.imread(image_path)
        attacks = {}
        
        # 1. Gaussian Noise
        noise = np.random.normal(0, 15, img.shape).astype(np.uint8)
        noisy_img = cv2.add(img, noise)
        cv2.imwrite("static/attack_noise.jpg", noisy_img)
        attacks['noise'] = "static/attack_noise.jpg"

        # 2. Gaussian Blur
        blurred_img = cv2.GaussianBlur(img, (5, 5), 0)
        cv2.imwrite("static/attack_blur.jpg", blurred_img)
        attacks['blur'] = "static/attack_blur.jpg"
        
        # 3. JPEG Compression
        cv2.imwrite("static/attack_compress.jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 50])
        attacks['compress'] = "static/attack_compress.jpg"
        
        # 4. Cropping (Kesme)
        h, w = img.shape[:2]
        cropped_img = img[10:h-10, 10:w-10]
        cv2.imwrite("static/attack_crop.jpg", cropped_img)
        attacks['crop'] = "static/attack_crop.jpg"
        
        # 5. Rotation (Döndürme) - Hafif
        center = (w // 2, h // 2)
        matrix = cv2.getRotationMatrix2D(center, 5, 1.0)
        rotated_img = cv2.warpAffine(img, matrix, (w, h))
        cv2.imwrite("static/attack_rotate.jpg", rotated_img)
        attacks['rotate'] = "static/attack_rotate.jpg"
        
        return attacks

    def robustness_test(self, original_message, attack_type, attacked_image_path):
        """
        Dayanıklılık (Robustness) Metrikleri
        BER (Bit Error Rate) = Yanlış bit sayısı / Toplam bit sayısı
        """
        try:
            extracted = self.extract_watermark(attacked_image_path)
        except:
            return {
                'attack_type': attack_type,
                'original': original_message,
                'extracted': "OKUNAMADI",
                'ber': 1.0,
                'accuracy': 0.0,
                'recoverable': False
            }
        
        # Karakter düzeyinde karşılaştırma
        original_bin = self.str_to_binary(original_message)
        extracted_clean = extracted[:len(original_message)]
        extracted_bin = self.str_to_binary(extracted_clean)
        
        # Eğer uzunluklar farklıysa eksik kısmı 0 ile doldur
        if len(extracted_bin) < len(original_bin):
            extracted_bin += '0' * (len(original_bin) - len(extracted_bin))
        
        errors = sum(o != e for o, e in zip(original_bin, extracted_bin))
        ber = errors / len(original_bin) if len(original_bin) > 0 else 1.0
        
        accuracy = (1 - ber) * 100
        
        return {
            'attack_type': attack_type,
            'original': original_message,
            'extracted': extracted_clean,
            'ber': round(ber, 4),
            'accuracy': round(accuracy, 2),
            'recoverable': ber < 0.15  # %85 doğruluk eşiği
        }

    def plot_robustness_comparison(self, results):
        """
        Görsel Analiz
        Saldırı sonuçlarını bar chart olarak göster
        """
        # Boş sonuç kontrolü
        if not results:
            fig, ax = plt.subplots(figsize=(10, 6))
            ax.text(0.5, 0.5, 'Saldırı testi sonucu yok', ha='center', va='center', fontsize=14)
            ax.axis('off')
            buf = BytesIO()
            fig.savefig(buf, format='png', bbox_inches='tight', dpi=100)
            buf.seek(0)
            plt.close(fig)
            return base64.b64encode(buf.read()).decode('utf-8')
        
        attacks = [r['attack_type'] for r in results]
        accuracies = [r['accuracy'] for r in results]
        
        fig, ax = plt.subplots(figsize=(10, 6))
        colors = ['green' if a > 85 else 'orange' if a > 70 else 'red' for a in accuracies]
        bars = ax.bar(attacks, accuracies, color=colors, edgecolor='black', linewidth=1.5)
        
        # Değerleri bar üstüne yaz
        for bar, acc in zip(bars, accuracies):
            height = bar.get_height()
            ax.text(bar.get_x() + bar.get_width()/2., height,
                    f'{acc:.1f}%', ha='center', va='bottom', fontweight='bold')
        
        ax.axhline(y=85, color='red', linestyle='--', linewidth=2, label='Kabul Edilebilir Eşik (%85)')
        ax.set_ylabel('Doğruluk Oranı (%)', fontsize=12, fontweight='bold')
        ax.set_xlabel('Saldırı Tipi', fontsize=12, fontweight='bold')
        ax.set_title('Saldırılara Karşı Dayanıklılık Analizi', fontsize=14, fontweight='bold')
        ax.set_ylim(0, 105)
        ax.legend(fontsize=10)
        ax.grid(axis='y', alpha=0.3)
        
        buf = BytesIO()
        fig.savefig(buf, format='png', bbox_inches='tight', dpi=100)
        buf.seek(0)
        plt.close(fig)
        return base64.b64encode(buf.read()).decode('utf-8')

    def psnr_vs_message_length(self, image_path):
        """
        Kapasite vs Kalite Analizi
        Mesaj uzunluğu arttıkça PSNR nasıl değişir?
        """
        lengths = [10, 50, 100, 200, 300]
        psnr_values = []
        valid_lengths = []
        
        for length in lengths:
            msg = "A" * length
            try:
                result = self.embed_watermark(image_path, msg, f"temp_{length}.jpg", use_segmentation=False)
                psnr_values.append(result['psnr'])
                valid_lengths.append(length)
            except Exception as e:
                print(f"PSNR test hatası (length={length}): {e}")
                continue  # Hatalı olanları atla
        
        plt.figure(figsize=(10, 6))
        
        # Boş veri kontrolü
        if not psnr_values:
            fig, ax = plt.subplots(figsize=(10, 6))
            ax.text(0.5, 0.5, 'PSNR verisi hesaplanamadı', ha='center', va='center', fontsize=14)
            ax.axis('off')
            buf = BytesIO()
            fig.savefig(buf, format='png', bbox_inches='tight', dpi=100)
            buf.seek(0)
            plt.close(fig)
            return base64.b64encode(buf.read()).decode('utf-8')
        
        fig, ax = plt.subplots(figsize=(10, 6))
        ax.plot(valid_lengths, psnr_values, marker='o', linewidth=2.5, markersize=8, color='blue')
        ax.set_xlabel('Mesaj Uzunluğu (karakter)', fontsize=12, fontweight='bold')
        ax.set_ylabel('PSNR (dB)', fontsize=12, fontweight='bold')
        ax.set_title('Mesaj Uzunluğu vs Görüntü Kalitesi', fontsize=14, fontweight='bold')
        ax.grid(True, alpha=0.3)
        ax.axhline(y=40, color='green', linestyle='--', label='Mükemmel Kalite (>40 dB)')
        ax.axhline(y=30, color='orange', linestyle='--', label='Kabul Edilebilir (>30 dB)')
        ax.legend()
        
        buf = BytesIO()
        fig.savefig(buf, format='png', bbox_inches='tight', dpi=100)
        buf.seek(0)
        plt.close(fig)
        return base64.b64encode(buf.read()).decode('utf-8')

    def embed_watermark(self, image_path, secret_message, output_path, use_segmentation=False):
        """
        Frekans Alanında İşleme (DCT) + Bölütleme
        """
        img = cv2.imread(image_path)
        if img is None: raise ValueError("Resim okunamadı!")
        
        h, w, _ = img.shape
        full_message = secret_message + "###"
        binary_msg = self.str_to_binary(full_message)
        msg_len = len(binary_msg)
        
        # YCrCb Dönüşümü
        img_ycrcb = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
        y, cr, cb = cv2.split(img_ycrcb)
        y = np.float32(y)

        # Bölütleme maskesi oluştur (isteğe bağlı)
        if use_segmentation:
            mask, mask_base64 = self.create_embedding_mask(img)
        else:
            mask = np.ones((h, w), dtype=np.uint8) * 255
            mask_base64 = None

        data_index = 0
        hist_original = self.generate_histogram(img, "Orijinal Histogram")

        for i in range(0, h, self.block_size):
            for j in range(0, w, self.block_size):
                # Bölütleme kontrolü: Sadece maskelenmiş alanlara göm
                if data_index < msg_len and mask[i, j] == 255:
                    block = y[i:i+8, j:j+8]
                    if block.shape != (8, 8): continue

                    P = self.calculate_dynamic_p(block)
                    dct_block = cv2.dct(block)
                    
                    v1 = dct_block[3, 2]
                    v2 = dct_block[2, 3]
                    bit = int(binary_msg[data_index])
                    
                    if bit == 1:
                        if v1 <= v2 + P:
                            diff = (v2 + P) - v1
                            v1 += diff / 2
                            v2 -= diff / 2
                    else:
                        if v1 >= v2 - P:
                            diff = v1 - (v2 - P)
                            v1 -= diff / 2
                            v2 += diff / 2
                            
                    dct_block[3, 2] = v1
                    dct_block[2, 3] = v2
                    
                    y[i:i+8, j:j+8] = cv2.idct(dct_block)
                    data_index += 1

        y = np.uint8(np.clip(y, 0, 255))
        merged = cv2.merge((y, cr, cb))
        result_img = cv2.cvtColor(merged, cv2.COLOR_YCrCb2BGR)
        cv2.imwrite(output_path, result_img)
        
        # Metrikler
        mse = np.mean((img - result_img) ** 2)
        psnr = 100 if mse == 0 else 20 * math.log10(255.0 / math.sqrt(mse))
        
        hist_watermarked = self.generate_histogram(result_img, "Damgalı Histogram")

        return {
            "mse": mse, 
            "psnr": psnr, 
            "hist_original": hist_original,
            "hist_watermarked": hist_watermarked,
            "mask_visual": mask_base64,
            "embedded_bits": data_index,
            "capacity_used": f"{data_index}/{(h//8)*(w//8)} (%{(data_index/((h//8)*(w//8))*100):.1f})"
        }

    def extract_watermark(self, image_path, use_segmentation=False):
        """
        Gizli mesajı geri okur.
        Gömme işleminde kullanılan aynı maske mantığıyla çıkarma yapar.
        """
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError("Resim okunamadı!")
        
        img_ycrcb = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
        y, _, _ = cv2.split(img_ycrcb)
        y = np.float32(y)
        
        h, w = y.shape
        binary_msg = ""
        
        # Gömme işlemindeki aynı maskeyi oluştur
        if use_segmentation:
            mask, _ = self.create_embedding_mask(img)
        else:
            mask = np.ones((h, w), dtype=np.uint8) * 255
        
        for i in range(0, h, self.block_size):
            for j in range(0, w, self.block_size):
                # Sadece maskelenmiş alanlardan oku (gömme ile senkron)
                if mask[i, j] == 255:
                    block = y[i:i+8, j:j+8]
                    if block.shape != (8, 8): 
                        continue
                    
                    dct_block = cv2.dct(block)
                    v1 = dct_block[3, 2]
                    v2 = dct_block[2, 3]
                    
                    if v1 > v2: 
                        binary_msg += "1"
                    else: 
                        binary_msg += "0"
                    
        extracted_text = self.binary_to_str(binary_msg)
        if "###" in extracted_text:
            return extracted_text.split("###")[0]
        else:
            return extracted_text[:50] + "..."

    def generate_comprehensive_report(self, image_path, secret_message, output_path):
        """
        Kapsamlı Analiz ve Raporlama
        Tüm testleri tek seferde çalıştırır ve rapor döner.
        """
        report = {}
        
        # 1. Frekans Analizi (FFT vs DCT)
        print("Frekans analizi yapılıyor...")
        report['freq_comparison'] = self.frequency_domain_comparison(image_path)
        
        # 2. Bit Plane Slicing
        print("Bit plane slicing yapılıyor...")
        report['bit_planes'] = self.bit_plane_slicing(image_path)
        
        # 3. Watermark Embedding
        print("Watermark gömülüyor...")
        embed_result = self.embed_watermark(image_path, secret_message, output_path, use_segmentation=False)
        report['embed_metrics'] = embed_result
        
        # 4. PSNR vs Message Length
        print("PSNR analizi yapılıyor...")
        report['psnr_graph'] = self.psnr_vs_message_length(image_path)
        
        # 5. Saldırı Testleri
        print("Saldırı testleri başlıyor...")
        attacks = self.apply_attacks(output_path)
        
        robustness_results = []
        for attack_name, attack_path in attacks.items():
            result = self.robustness_test(secret_message, attack_name, attack_path)
            robustness_results.append(result)
        
        report['robustness_results'] = robustness_results
        report['robustness_graph'] = self.plot_robustness_comparison(robustness_results)
        
        # 6. Özet İstatistikler
        avg_accuracy = sum(r['accuracy'] for r in robustness_results) / len(robustness_results)
        report['summary'] = {
            'avg_robustness': round(avg_accuracy, 2),
            'psnr': round(embed_result['psnr'], 2),
            'mse': round(embed_result['mse'], 4),
            'capacity_used': embed_result['capacity_used'],
            'passed_attacks': sum(1 for r in robustness_results if r['recoverable'])
        }
        
        print("Tüm analizler tamamlandı!")
        return report


# --- TEST KISMI ---
if __name__ == "__main__":
    import os
    os.makedirs("static", exist_ok=True)
    
    engine = WatermarkEngine()
    
    input_img = "test.jpg"
    output_img = "damgali_test.jpg"
    secret_msg = "OgrenciNo:2025-OnayliBelge"
    
    try:
        # KAPSAMLI RAPOR OLUŞTUR
        print("Kapsamlı analiz başlıyor...")
        report = engine.generate_comprehensive_report(input_img, secret_msg, output_img)
        
        print("\n" + "="*50)
        print("SONUÇ ÖZETİ")
        print("="*50)
        print(f"PSNR: {report['summary']['psnr']} dB")
        print(f"MSE: {report['summary']['mse']}")
        print(f"Kapasite Kullanımı: {report['summary']['capacity_used']}")
        print(f"Ortalama Dayanıklılık: %{report['summary']['avg_robustness']}")
        print(f"Geçilen Saldırı Sayısı: {report['summary']['passed_attacks']}/{len(report['robustness_results'])}")
        
        print("\nDetaylı Saldırı Sonuçları:")
        for result in report['robustness_results']:
            status = "PASS" if result['recoverable'] else "FAIL"
            print(f"{status} {result['attack_type']}: %{result['accuracy']} (BER: {result['ber']})")
        
        print("\nOluşturulan dosyalar:")
        print(f"  - {output_img}")
        print(f"  - static/attack_*.jpg (5 saldırı görseli)")
        print(f"  - Grafikler base64 olarak rapor içinde")
        
    except Exception as e:
        print(f"Hata: {e}")
        import traceback
        traceback.print_exc()