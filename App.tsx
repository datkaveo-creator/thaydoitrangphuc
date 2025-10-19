import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ImageCard } from './components/ImageCard';
import { Sidebar } from './components/Sidebar';
import { SavedOutfits } from './components/SavedOutfits';
import { WebcamCapture } from './components/WebcamCapture';
import { separateOutfit, generateTryOnImage } from './services/geminiService';
import type { CustomizationState } from './types';
import { INITIAL_CUSTOMIZATIONS } from './constants';

// Thêm một loại cho trang phục được lưu trữ
type SavedOutfitItem = {
  url: string;
  timestamp: number;
};
const SAVED_OUTFITS_KEY = 'ai_fashion_saved_outfits';
const OUTFIT_EXPIRATION_MS = 10 * 24 * 60 * 60 * 1000; // 10 ngày tính bằng mili giây

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [separatedOutfit, setSeparatedOutfit] = useState<string | null>(null);
  const [savedOutfits, setSavedOutfits] = useState<string[]>([]);
  const [newModelImage, setNewModelImage] = useState<string | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [finalImages, setFinalImages] = useState<string[]>([]);
  const [selectedFinalImage, setSelectedFinalImage] = useState<string | null>(null);

  const [isSeparating, setIsSeparating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isWebcamOpen, setIsWebcamOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [customizations, setCustomizations] = useState<CustomizationState>(INITIAL_CUSTOMIZATIONS);

  const originalImageInputRef = useRef<HTMLInputElement>(null);
  const newModelImageInputRef = useRef<HTMLInputElement>(null);
  const backgroundImageInputRef = useRef<HTMLInputElement>(null);
  const separatedOutfitInputRef = useRef<HTMLInputElement>(null);


  // Tải và lọc trang phục từ localStorage khi render lần đầu
  useEffect(() => {
    try {
      const storedOutfitsRaw = localStorage.getItem(SAVED_OUTFITS_KEY);
      if (storedOutfitsRaw) {
        const storedOutfits: SavedOutfitItem[] = JSON.parse(storedOutfitsRaw);
        const now = Date.now();
        const validOutfits = storedOutfits.filter(item => (now - item.timestamp) < OUTFIT_EXPIRATION_MS);

        // Nếu có trang phục hết hạn, cập nhật localStorage để dọn dẹp
        if (validOutfits.length !== storedOutfits.length) {
          localStorage.setItem(SAVED_OUTFITS_KEY, JSON.stringify(validOutfits));
        }

        setSavedOutfits(validOutfits.map(item => item.url));
      }
    } catch (err) {
      console.error("Không thể tải hoặc phân tích cú pháp các trang phục đã lưu từ localStorage.", err);
      // Xóa dữ liệu có thể bị hỏng
      localStorage.removeItem(SAVED_OUTFITS_KEY);
    }
  }, []); // Mảng phụ thuộc trống đảm bảo điều này chỉ chạy một lần khi mount

  const handleFileChange = (setter: React.Dispatch<React.SetStateAction<string | null>>) => (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSeparateOutfit = useCallback(async () => {
    if (!originalImage) {
      setError("Vui lòng tải ảnh gốc trước.");
      return;
    }
    setError(null);
    setIsSeparating(true);
    setSeparatedOutfit(null);
    try {
      const outfitImageUrl = await separateOutfit(originalImage);
      setSeparatedOutfit(outfitImageUrl);
    } catch (err) {
      setError("Không thể tách trang phục. Vui lòng thử lại.");
      console.error(err);
    } finally {
      setIsSeparating(false);
    }
  }, [originalImage]);

  const handleGenerateImage = useCallback(async () => {
    if (!newModelImage || !separatedOutfit) {
      setError("Vui lòng có đủ ảnh người mẫu mới và trang phục đã tách.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setFinalImages([]);
    setSelectedFinalImage(null);
    try {
      const imagePromises = Array(4).fill(null).map(() => 
        generateTryOnImage(newModelImage, separatedOutfit, customizations, backgroundImage)
      );
      const results = await Promise.all(imagePromises);
      setFinalImages(results);
      setSelectedFinalImage(results[0] || null);
    } catch (err) {
      setError("Không thể tạo ảnh. Vui lòng thử lại.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  }, [newModelImage, separatedOutfit, customizations, backgroundImage]);
  
  const handleSaveOutfit = useCallback(() => {
    if (separatedOutfit) {
      try {
        const newItem: SavedOutfitItem = { url: separatedOutfit, timestamp: Date.now() };

        const storedOutfitsRaw = localStorage.getItem(SAVED_OUTFITS_KEY);
        const currentOutfits: SavedOutfitItem[] = storedOutfitsRaw ? JSON.parse(storedOutfitsRaw) : [];

        // Thêm vào đầu và giới hạn 20
        const updatedOutfits = [newItem, ...currentOutfits].slice(0, 20);

        localStorage.setItem(SAVED_OUTFITS_KEY, JSON.stringify(updatedOutfits));
        setSavedOutfits(updatedOutfits.map(item => item.url));
      } catch (err) {
        console.error("Không thể lưu trang phục vào localStorage.", err);
        // Dự phòng chỉ cập nhật trạng thái nếu localStorage không thành công
        setSavedOutfits(prev => [separatedOutfit, ...prev].slice(0, 20));
      }
    }
  }, [separatedOutfit]);

  const handleSelectSavedOutfit = (outfitUrl: string) => {
    setSeparatedOutfit(outfitUrl);
  };

  const handleDownloadOutfit = useCallback(() => {
    if(separatedOutfit) {
        const link = document.createElement('a');
        link.href = separatedOutfit;
        link.download = 'separated-outfit.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  }, [separatedOutfit]);
  
  const handleDownloadFinalImage = useCallback(() => {
    if(selectedFinalImage) {
        const link = document.createElement('a');
        link.href = selectedFinalImage;
        link.download = 'final-result.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  }, [selectedFinalImage]);

  const resetAll = () => {
    setOriginalImage(null);
    setSeparatedOutfit(null);
    setNewModelImage(null);
    setBackgroundImage(null);
    setFinalImages([]);
    setSelectedFinalImage(null);
    setIsSeparating(false);
    setIsGenerating(false);
    setError(null);
    setCustomizations(INITIAL_CUSTOMIZATIONS);
    setIsWebcamOpen(false);
  };


  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 lg:p-8">
      <header className="text-center mb-8">
        <h1 className="text-3xl lg:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
          ỨNG DỤNG THAY ĐỔI TRANG PHUC CỦA THẦY HỒ TẤN ĐẠT
        </h1>
        <p className="text-slate-400 mt-2">
          Tách trang phục và thử chúng trên các người mẫu khác nhau một cách liền mạch.
        </p>
      </header>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-md relative mb-6 max-w-4xl mx-auto text-center">
          <strong className="font-bold">Lỗi: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <main>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ImageCard
            step={1}
            title="Người mẫu & Trang phục Gốc"
            imageUrl={originalImage}
            isLoading={false}
            onButtonClick={() => originalImageInputRef.current?.click()}
            buttonText="Đổi ảnh Gốc"
            actionButtonText="Tách Trang phục"
            onActionButtonClick={handleSeparateOutfit}
            isActionDisabled={!originalImage || isSeparating}
          />
          <ImageCard
            step={2}
            title="Trang phục đã tách"
            imageUrl={separatedOutfit}
            isLoading={isSeparating}
            buttonText="Tải về"
            onButtonClick={handleDownloadOutfit}
            isButtonDisabled={!separatedOutfit}
            middleButtonText="Upload"
            onMiddleButtonClick={() => separatedOutfitInputRef.current?.click()}
            isMiddleButtonDisabled={isSeparating}
            actionButtonText="Lưu ảnh"
            onActionButtonClick={handleSaveOutfit}
            isActionDisabled={!separatedOutfit}
          />
          <ImageCard
            step={3}
            title="Người mẫu Mới"
            imageUrl={newModelImage}
            isLoading={false}
            buttonText="Tải ảnh"
            onButtonClick={() => newModelImageInputRef.current?.click()}
            middleButtonText="Chụp hình"
            onMiddleButtonClick={() => setIsWebcamOpen(true)}
          />
          <ImageCard
            step={4}
            title="Tải bối cảnh hay phông nền nếu có"
            imageUrl={backgroundImage}
            isLoading={false}
            onButtonClick={() => backgroundImageInputRef.current?.click()}
            buttonText="Tải bối cảnh"
          />
        </div>
        
        <div className="mt-6 flex flex-col lg:flex-row gap-8">
          <SavedOutfits savedOutfits={savedOutfits} onSelectOutfit={handleSelectSavedOutfit} />
          <Sidebar customizations={customizations} setCustomizations={setCustomizations} />
          
          <div className="flex-grow flex flex-col">
            <ImageCard
              step={5}
              title="Kết quả Cuối cùng"
              imageUrl={selectedFinalImage}
              isLoading={isGenerating}
              thumbnails={finalImages}
              onThumbnailClick={setSelectedFinalImage}
              showUploadIcon={!selectedFinalImage && !isGenerating}
              buttonText="Tải xuống"
              onButtonClick={handleDownloadFinalImage}
              isButtonDisabled={!selectedFinalImage}
            />
            <div className="mt-8 flex justify-center items-center gap-4">
               <button
                  onClick={handleGenerateImage}
                  disabled={!newModelImage || !separatedOutfit || isGenerating}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGenerating ? "Đang tạo..." : "Thử đồ cho Người mẫu Mới"}
                </button>
                <button
                  onClick={resetAll}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50"
                >
                  Làm lại từ đầu
                </button>
            </div>
          </div>
        </div>
      </main>

      <input type="file" accept="image/*" ref={originalImageInputRef} onChange={handleFileChange(setOriginalImage)} className="hidden" />
      <input type="file" accept="image/*" ref={newModelImageInputRef} onChange={handleFileChange(setNewModelImage)} className="hidden" />
      <input type="file" accept="image/*" ref={backgroundImageInputRef} onChange={handleFileChange(setBackgroundImage)} className="hidden" />
      <input type="file" accept="image/*" ref={separatedOutfitInputRef} onChange={handleFileChange(setSeparatedOutfit)} className="hidden" />

      {isWebcamOpen && (
        <WebcamCapture
          onCapture={(imageSrc) => {
            setNewModelImage(imageSrc);
            setIsWebcamOpen(false);
          }}
          onClose={() => setIsWebcamOpen(false)}
        />
      )}
    </div>
  );
};

export default App;