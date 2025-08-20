import React, { memo, useState } from 'react';
import { Exercise } from '../types';

interface ExerciseImagesProps {
  exercise: Exercise;
  className?: string;
}

// Modal per visualizzare l'immagine a schermo intero
const ImageModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  alt: string;
}> = ({ isOpen, onClose, imageUrl, alt }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="relative max-w-full max-h-full">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white text-2xl font-bold bg-black bg-opacity-50 rounded-full w-10 h-10 flex items-center justify-center hover:bg-opacity-70 transition-all z-10"
        >
          ×
        </button>
        <img
          src={imageUrl}
          alt={alt}
          className="max-w-full max-h-full object-contain"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
};

export const ExerciseImages: React.FC<ExerciseImagesProps> = memo(({ 
  exercise,
  className = "flex gap-2 my-2"
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Mostra il contenuto solo se è presente un URL
  if (!exercise.imageUrl) {
    return null;
  }

  // Funzione per determinare se l'URL è un video
  const isVideo = (url: string): boolean => {
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'];
    const videoDomains = ['youtube.com', 'youtu.be', 'vimeo.com', 'dailymotion.com'];
    
    const lowerUrl = url.toLowerCase();
    
    // Controlla estensioni video
    if (videoExtensions.some(ext => lowerUrl.includes(ext))) {
      return true;
    }
    
    // Controlla domini video
    if (videoDomains.some(domain => lowerUrl.includes(domain))) {
      return true;
    }
    
    return false;
  };

  // Funzione per convertire URL YouTube in formato embed
  const getYouTubeEmbedUrl = (url: string): string => {
    const youtubeRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/;
    const match = url.match(youtubeRegex);
    if (match) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
    return url;
  };

  const isVideoUrl = isVideo(exercise.imageUrl);

  return (
    <>
      <div className={className}>
        {isVideoUrl ? (
          <div className="w-full max-w-md aspect-video rounded-lg border border-gray-500 overflow-hidden">
            {exercise.imageUrl.includes('youtube.com') || exercise.imageUrl.includes('youtu.be') ? (
              <iframe
                src={getYouTubeEmbedUrl(exercise.imageUrl)}
                title={`${exercise.name} - video tutorial`}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={exercise.imageUrl}
                controls
                className="w-full h-full object-contain"
                onError={(e) => {
                  console.error('Errore nel caricamento del video:', exercise.imageUrl);
                  (e.target as HTMLVideoElement).style.display = 'none';
                }}
              >
                Il tuo browser non supporta la riproduzione video.
              </video>
            )}
          </div>
        ) : (
          <div className="w-full max-w-md aspect-square rounded-lg border border-gray-500 overflow-hidden bg-gray-100">
            <img
              src={exercise.imageUrl}
              alt={`${exercise.name} - tecnica corretta`}
              className="w-full h-full object-contain cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => setIsModalOpen(true)}
              onError={(e) => {
                console.error('Errore nel caricamento dell\'immagine:', exercise.imageUrl);
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}
      </div>

      {/* Modal per visualizzare l'immagine a schermo intero */}
      <ImageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        imageUrl={exercise.imageUrl}
        alt={`${exercise.name} - tecnica corretta`}
      />
    </>
  );
});