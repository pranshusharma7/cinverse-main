'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Star, Plus, Check, Info } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Movie } from '@/lib/types';
import { addToPlaylist, removeFromPlaylist, isInPlaylist } from '@/lib/storage';
import { playGlassClick, playGlassHover } from '@/lib/sound';

interface MovieCardProps {
  movie: Movie;
  showCategory?: boolean;
  onOpenDetails?: (movie: Movie) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  showCategory = true,
  onOpenDetails,
}) => {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const [inList, setInList] = useState(false);

  // Smooth 60fps 3D tilt & specular spotlight motion values
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-6, 6]), {
    stiffness: 260,
    damping: 22,
  });
  const glareX = useSpring(useTransform(mouseX, [0, 1], [0, 100]), {
    stiffness: 220,
    damping: 25,
  });
  const glareY = useSpring(useTransform(mouseY, [0, 1], [0, 100]), {
    stiffness: 220,
    damping: 25,
  });
  const glareBackground = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(circle at ${x}% ${y}%, rgba(255, 248, 238, 0.24) 0%, transparent 62%)`
  );

  useEffect(() => {
    setInList(isInPlaylist(movie.id));
    const handleUpdate = () => setInList(isInPlaylist(movie.id));
    window.addEventListener('playlist_changed', handleUpdate);
    return () => window.removeEventListener('playlist_changed', handleUpdate);
  }, [movie.id]);

  const handleMouseEnter = () => {
    playGlassHover();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, x)));
    mouseY.set(Math.max(0, Math.min(1, y)));
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const togglePlaylist = (e: React.MouseEvent) => {
    e.stopPropagation();
    playGlassClick();
    if (inList) {
      removeFromPlaylist(movie.id);
    } else {
      addToPlaylist(movie);
    }
  };

  const handleDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    playGlassClick();
    if (onOpenDetails) {
      onOpenDetails(movie);
    } else {
      router.push(`/movie/${movie.id}`);
    }
  };

  return (
    <motion.div
      ref={cardRef}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
      }}
      whileHover={{ y: -7, scale: 1.025 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => {
        playGlassClick();
        if (onOpenDetails) {
          onOpenDetails(movie);
        } else {
          router.push(`/movie/${movie.id}`);
        }
      }}
      className="group poster-sheen relative rounded-2xl sm:rounded-[1.6rem] overflow-hidden border border-[#E5DDD2] hover:border-[#C9B9AC] transition-[border-color,box-shadow] duration-300 shadow-sm hover:shadow-[0_22px_45px_-12px_rgba(45,18,22,0.32),0_0_24px_-4px_rgba(122,36,43,0.22)] cursor-pointer bg-[#FFFDFB] flex flex-col aspect-[2/3] will-change-transform select-none"
    >
      {/* Poster Image with Smooth Cinematic Zoom */}
      <img
        src={movie.posterUrl || movie.backdropUrl}
        alt={movie.title}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
      />

      {/* Interactive Cursor Spotlight Glare */}
      <motion.div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10"
        style={{ background: glareBackground }}
      />

      {/* Warm Cinematic Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#231215] via-[#231215]/35 to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-300" />

      {/* Top action pills: Rating, Info, and Watchlist */}
      <div className="relative z-20 p-3 sm:p-3.5 flex items-center justify-between">
        {movie.rating ? (
          <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF5EE]/95 backdrop-blur-md border border-[#E8DFD4] text-[#231215] shadow-xs tabular-nums transition-transform duration-300 group-hover:scale-105">
            <Star className="w-3 h-3 fill-[#C27803] text-[#C27803]" />
            {movie.rating.toFixed(1)}
          </span>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-1.5 opacity-90 sm:opacity-0 sm:translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <button
            onClick={handleDetails}
            aria-label="Film details"
            className="p-1.5 rounded-full bg-[#FAF7F2]/95 hover:bg-white text-[#3A2427] border border-[#E5DDD2] backdrop-blur-md transition hover:scale-110 active:scale-95 shadow-xs"
          >
            <Info className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={togglePlaylist}
            aria-label={inList ? 'Remove from Watchlist' : 'Add to Watchlist'}
            className={`p-1.5 rounded-full backdrop-blur-md transition hover:scale-110 active:scale-95 shadow-xs ${
              inList
                ? 'bg-[#7A242B] text-white border border-[#7A242B]'
                : 'bg-[#FAF7F2]/95 hover:bg-white text-[#3A2427] border border-[#E5DDD2]'
            }`}
          >
            {inList ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Hover Center Quick Screen Trigger with Pulsing Halo */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-20">
        <div className="play-pulse-ring w-12 h-12 rounded-full bg-[#7A242B]/95 backdrop-blur-md text-white flex items-center justify-center shadow-2xl border border-white/30 transform scale-50 group-hover:scale-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
          <Play className="w-5 h-5 fill-current ml-0.5" />
        </div>
      </div>

      {/* Bottom Info: Title, Genres & Release Year */}
      <div className="relative z-20 mt-auto p-3.5 sm:p-4 space-y-1 transform transition-transform duration-300 ease-out group-hover:-translate-y-1">
        {showCategory && movie.genres?.[0] && (
          <span className="inline-block text-[10px] uppercase font-sans tracking-wider text-amber-200/90 font-semibold">
            {movie.genres[0]}
          </span>
        )}
        <h3 className="font-serif text-sm sm:text-base font-bold text-white line-clamp-1 leading-snug group-hover:text-amber-100 transition-colors">
          {movie.title}
        </h3>
        <div className="flex items-center gap-2 text-[11px] text-[#FAF5EE]/80 tabular-nums">
          {movie.releaseYear && <span>{movie.releaseYear}</span>}
          {movie.runtime && (
            <>
              <span>•</span>
              <span>{movie.runtime}</span>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};
