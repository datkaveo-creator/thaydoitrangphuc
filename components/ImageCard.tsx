import React from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface ImageCardProps {
  step: number;
  title: string;
  imageUrl: string | null;
  isLoading: boolean;
  buttonText?: string;
  onButtonClick?: () => void;
  isButtonDisabled?: boolean;
  middleButtonText?: string;
  onMiddleButtonClick?: () => void;
  isMiddleButtonDisabled?: boolean;
  actionButtonText?: string;
  onActionButtonClick?: () => void;
  isActionDisabled?: boolean;
  thumbnails?: string[];
  onThumbnailClick?: (url: string) => void;
  showUploadIcon?: boolean;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  step,
  title,
  imageUrl,
  isLoading,
  buttonText,
  onButtonClick,
  isButtonDisabled = false,
  middleButtonText,
  onMiddleButtonClick,
  isMiddleButtonDisabled = false,
  actionButtonText,
  onActionButtonClick,
  isActionDisabled = false,
  thumbnails = [],
  onThumbnailClick,
  showUploadIcon = true
}) => {
  const cardContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-400"></div>
        </div>
      );
    }
    if (imageUrl) {
      return <img src={imageUrl} alt={title} className="w-full h-full object-contain" />;
    }
    if(showUploadIcon){
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-500">
              <UploadIcon className="w-16 h-16 mb-4" />
              <p>Tải ảnh lên</p>
            </div>
          );
    }
    return null;
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 flex flex-col shadow-lg h-full">
      <h3 className="text-lg font-semibold mb-3">
        <span className="bg-indigo-600 text-white rounded-full w-7 h-7 inline-flex items-center justify-center mr-2">{step}</span>
        {title}
      </h3>
      <div className="flex-grow bg-slate-900/50 rounded-md min-h-[260px] flex items-center justify-center my-2 relative overflow-hidden">
        {cardContent()}
      </div>
      
      {thumbnails.length > 0 && !isLoading && (
        <div className="flex space-x-2 p-2 justify-center bg-slate-900/50 rounded-md mt-2">
          {thumbnails.map((thumb, index) => (
            <img
              key={index}
              src={thumb}
              alt={`thumbnail ${index + 1}`}
              className={`w-16 h-16 object-cover rounded-md cursor-pointer border-2 hover:border-indigo-500 transition-all ${imageUrl === thumb ? 'border-indigo-500' : 'border-transparent'}`}
              onClick={() => onThumbnailClick?.(thumb)}
            />
          ))}
        </div>
      )}

      <div className="mt-auto pt-4 flex flex-col sm:flex-row gap-3">
        {buttonText && onButtonClick && (
          <button
            onClick={onButtonClick}
            disabled={isButtonDisabled}
            className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {buttonText}
          </button>
        )}
        {middleButtonText && onMiddleButtonClick && (
          <button
            onClick={onMiddleButtonClick}
            disabled={isMiddleButtonDisabled}
            className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {middleButtonText}
          </button>
        )}
        {actionButtonText && onActionButtonClick && (
          <button
            onClick={onActionButtonClick}
            disabled={isActionDisabled}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading && actionButtonText === "Tách Trang phục" ? 'Đang tách...' : isLoading && actionButtonText === "Thử đồ cho Người mẫu Mới" ? "Đang tạo..." : actionButtonText}
          </button>
        )}
      </div>
    </div>
  );
};