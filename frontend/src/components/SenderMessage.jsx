import React, { useEffect, useRef, useState } from 'react';
import dp from "../assets/dp.webp";
import { useSelector } from 'react-redux';
import { IoCheckmarkDone } from "react-icons/io5";

function SenderMessage({ image, message, timestamp, status }) {
  const scroll = useRef();
  const { userData } = useSelector(state => state.user);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);

  useEffect(() => {
    scroll?.current?.scrollIntoView({ behavior: "smooth" });
  }, [message, image]);

  const handleImageLoad = () => {
    setImageLoaded(true);
    scroll?.current?.scrollIntoView({ behavior: "smooth" });
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Full Image Modal */}
      {showFullImage && image && (
        <div
          className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowFullImage(false)}
        >
          <img 
            src={image} 
            alt="Full view" 
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-2xl shadow-2xl animate-in zoom-in-95 duration-300" 
          />
        </div>
      )}

      {/* Message Container - Full Width, Justify End (Right) */}
      <div className="w-full flex justify-end" ref={scroll}>
        <div className="flex items-end gap-2.5 max-w-[75%] lg:max-w-[65%] group">
          {/* Message Bubble */}
          <div className="flex flex-col items-end gap-1">
            <div className="relative bg-gradient-to-br from-cyan-500 to-teal-500 rounded-2xl rounded-br-sm shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
              {/* Bubble tail */}
              <div 
                className="absolute -right-[6px] bottom-0 w-3 h-3 bg-teal-500"
                style={{ clipPath: "polygon(0 0, 0 100%, 100% 100%)" }}
              />

              {/* Image */}
              {image && !imageError && (
                <div
                  className="relative cursor-pointer group/img"
                  onClick={() => setShowFullImage(true)}
                >
                  {!imageLoaded && (
                    <div className="w-[220px] h-[160px] bg-cyan-400/30 animate-pulse rounded-t-2xl flex items-center justify-center">
                      <svg className="w-8 h-8 text-white/50" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                      </svg>
                    </div>
                  )}
                  <img
                    src={image}
                    alt="Shared"
                    className={`max-w-[220px] min-w-[160px] object-cover transition-all duration-300 ${message ? 'rounded-t-2xl' : 'rounded-2xl'} ${imageLoaded ? 'opacity-100' : 'opacity-0 h-0'}`}
                    onLoad={handleImageLoad}
                    onError={() => setImageError(true)}
                  />
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/10 transition-colors duration-200 flex items-center justify-center">
                    <svg className="w-8 h-8 text-white opacity-0 group-hover/img:opacity-100 transition-opacity duration-200 drop-shadow-lg" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Image Error State */}
              {image && imageError && (
                <div className="w-[180px] h-[100px] bg-cyan-400/30 rounded-t-2xl flex flex-col items-center justify-center gap-2">
                  <svg className="w-8 h-8 text-white/60" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                  <span className="text-xs text-white/60">Failed to load</span>
                </div>
              )}

              {/* Text */}
              {message && (
                <div className={`px-4 ${image && !imageError ? 'pt-2.5 pb-1' : 'py-2.5'}`}>
                  <p className="text-[14.5px] text-white leading-relaxed break-words whitespace-pre-wrap">
                    {message}
                  </p>
                </div>
              )}

              {/* Timestamp + Read receipts */}
              <div className={`flex items-center justify-end gap-1 ${message ? 'px-4 pb-2' : 'px-3 pb-1.5 absolute bottom-0 right-0'}`}>
                <span className={`text-[10px] font-medium ${message ? 'text-white/70' : 'text-white/80 bg-black/20 px-1.5 py-0.5 rounded-full'}`}>
                  {formatTime(timestamp) || ''}
                </span>
                <IoCheckmarkDone className={`w-4 h-4 ${status === 'read' ? 'text-blue-200' : 'text-white/60'}`} />
              </div>
            </div>
          </div>

          {/* Avatar */}
          <div className="flex-shrink-0 mb-1">
            <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-cyan-100 shadow-md transition-transform group-hover:scale-105">
              <img
                src={userData?.image || dp}
                alt={userData?.name || "You"}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default SenderMessage;