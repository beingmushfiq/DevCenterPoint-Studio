import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, X } from 'lucide-react';
import { useCms } from '../Context/CmsContext';

interface HeroVideoCardProps {
  className?: string;
}

export const HeroVideoCard: React.FC<HeroVideoCardProps> = ({ className = '' }) => {
  const cms = useCms();
  const videoRef = useRef<HTMLVideoElement>(null);

  const isEnabled = cms.getSetting('hero_video_enabled', 'true') !== 'false';
  const videoUrl = cms.getSetting('hero_video_url', '/launch_video.mp4');
  const mobileVideoUrl = cms.getSetting('hero_video_mobile_url', '/launch_video_mobile.mp4');
  const posterUrl = cms.getSetting('hero_video_poster', '/og-image.png');
  const caption = cms.getSetting('hero_video_caption', 'How DevCenterPoint builds practical business software');
  const soundDefault = cms.getSetting('hero_video_sound_default', 'false') === 'true';

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(!soundDefault);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isModalOpen) setIsModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  if (!isEnabled) return null;

  const activeSrc = isMobile && mobileVideoUrl ? mobileVideoUrl : videoUrl;

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <>
      <div
        className={`relative group rounded-2xl overflow-hidden glass-panel transition-all duration-300 ${className}`}
      >
        <div className="amber-rule w-full" aria-hidden="true" />

        {/* Clean Minimal Card Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b hairline-border text-xs text-[#475569] dark:text-[#B8C2CC]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#59BFD1]" />
            <span className="font-semibold text-[#19232D] dark:text-[#E9E3D8]">Studio Overview</span>
          </div>
          <span className="text-[11px] font-medium text-[#64748B] dark:text-[#8392A5]">2026</span>
        </div>

        {/* 16:9 Video Viewport */}
        <div className="relative aspect-video bg-[#000F26] cursor-pointer overflow-hidden" onClick={togglePlay}>
          <video
            ref={videoRef}
            src={activeSrc}
            poster={posterUrl}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />

          {/* Subtle bottom gradient for control contrast */}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#000F26]/80 to-transparent pointer-events-none" />

          {/* Clean Playback Controls */}
          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                aria-label={isPlaying ? 'Pause overview video' : 'Play overview video'}
                className="w-8 h-8 rounded-full bg-[#000F26]/75 hover:bg-[#2E4AF9] text-white backdrop-blur-sm border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={toggleSound}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                className="w-8 h-8 rounded-full bg-[#000F26]/75 hover:bg-[#2E4AF9] text-white backdrop-blur-sm border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
              aria-label="Open video fullscreen"
              className="w-8 h-8 rounded-full bg-[#000F26]/75 hover:bg-[#2E4AF9] text-white backdrop-blur-sm border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Plain-English Caption */}
        <div className="px-4 py-3 text-xs text-[#475569] dark:text-[#B8C2CC] bg-[var(--bg-subtle)]/60 border-t hairline-border">
          {caption}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000F26]/85 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="DevCenterPoint Overview Video"
        >
          <div
            className="relative w-full max-w-5xl rounded-2xl overflow-hidden bg-[#000F26] border border-[#E9E3D8]/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="text-sm font-semibold text-[#E9E3D8]">{caption}</span>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-[#E9E3D8] transition-colors cursor-pointer"
                aria-label="Close video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <video
              src={videoUrl}
              poster={posterUrl}
              controls
              autoPlay
              playsInline
              className="w-full aspect-video bg-black"
            />
          </div>
        </div>
      )}
    </>
  );
};
