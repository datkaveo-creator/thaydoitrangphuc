import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SwitchCameraIcon } from './icons/SwitchCameraIcon';

interface WebcamCaptureProps {
  onCapture: (imageSrc: string) => void;
  onClose: () => void;
}

export const WebcamCapture: React.FC<WebcamCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const getDevices = async () => {
      try {
        // We need to request permission first to get device labels.
        const tempStream = await navigator.mediaDevices.getUserMedia({ video: true });
        tempStream.getTracks().forEach(track => track.stop());

        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter(device => device.kind === 'videoinput');
        
        if (videoInputs.length === 0) {
          setError("Không tìm thấy webcam nào trên thiết bị của bạn.");
          return;
        }
        
        setVideoDevices(videoInputs);
        const frontCamera = videoInputs.find(d => d.label.toLowerCase().includes('front'));
        setCurrentDeviceId(frontCamera ? frontCamera.deviceId : videoInputs[0].deviceId);
      } catch (err) {
        console.error("Lỗi truy cập webcam hoặc liệt kê thiết bị: ", err);
        setError("Không thể truy cập webcam. Vui lòng kiểm tra quyền truy cập của trình duyệt và đảm bảo webcam không được sử dụng bởi ứng dụng khác.");
      }
    };

    getDevices();
  }, []);

  useEffect(() => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
    }

    if (currentDeviceId && !capturedImage) {
      const startStream = async () => {
        try {
          setError(null);
          const newStream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: currentDeviceId } }
          });
          if (videoRef.current) {
            videoRef.current.srcObject = newStream;
          }
          setStream(newStream);
        } catch (err) {
          console.error("Lỗi khi khởi động camera: ", err);
          setError("Không thể khởi động camera đã chọn.");
        }
      };
      startStream();
    }
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [currentDeviceId, capturedImage]);
  
  const isFrontCamera = videoDevices.find(d => d.deviceId === currentDeviceId)?.label.toLowerCase().includes('front') ?? true;


  const handleCapture = () => {
    if (videoRef.current && canvasRef.current && stream) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        if (isFrontCamera) {
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleUsePhoto = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onClose();
    }
  };
  
  const handleSwitchCamera = () => {
      if (videoDevices.length > 1) {
          const currentIndex = videoDevices.findIndex(d => d.deviceId === currentDeviceId);
          const nextIndex = (currentIndex + 1) % videoDevices.length;
          setCurrentDeviceId(videoDevices[nextIndex].deviceId);
      }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="webcam-modal-title">
      <div className="bg-slate-800 rounded-lg p-6 w-full max-w-2xl text-center relative shadow-2xl">
        <button onClick={onClose} className="absolute top-3 right-3 text-slate-400 hover:text-white transition-colors" aria-label="Close webcam">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <h2 id="webcam-modal-title" className="text-2xl font-bold mb-4">Chụp ảnh từ Webcam</h2>
        
        {error && <div className="text-red-400 bg-red-900/50 border border-red-700 rounded-md p-3 mb-4">{error}</div>}

        <div className="bg-black rounded-md overflow-hidden aspect-video w-full mb-4 border border-slate-700">
          {capturedImage ? (
            <img src={capturedImage} alt="Ảnh đã chụp" className="w-full h-full object-contain" />
          ) : (
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className={`w-full h-full object-contain transition-transform duration-300 ${error ? 'hidden' : ''}`}
              style={{ transform: isFrontCamera ? 'scaleX(-1)' : 'scaleX(1)'}}
            ></video>
          )}
          <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
        
        <div className="flex justify-center items-center gap-4">
          {capturedImage ? (
            <>
              <button onClick={handleRetake} className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                Chụp lại
              </button>
              <button onClick={handleUsePhoto} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                Dùng ảnh này
              </button>
            </>
          ) : (
             <>
              {videoDevices.length > 1 && (
                 <button 
                    onClick={handleSwitchCamera}
                    disabled={!!error || !stream}
                    className="bg-slate-700 hover:bg-slate-600 text-white font-bold p-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Đổi camera"
                 >
                    <SwitchCameraIcon className="w-6 h-6" />
                 </button>
              )}
              <button 
                onClick={handleCapture} 
                disabled={!!error || !stream} 
                className="flex-grow bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Chụp
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};