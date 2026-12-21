import React, { useEffect, useState } from 'react';
import type { CharacterId, Expression } from '../types/arcade';
import {
  CHARACTERS,
  getFaceUrl,
  getFallbackSvgDataUri,
  isChildCharacter,
  isImageFailed,
} from '../utils/assets';

export interface CharacterAvatarProps {
  characterId: CharacterId;
  expression?: Expression;
  size?: number;
  className?: string;
  showBody?: boolean;
  alt?: string;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  characterId,
  expression = 'feliz',
  size = 64,
  className = '',
  showBody = false,
  alt,
}) => {
  const meta = CHARACTERS[characterId];
  const primaryUrl = getFaceUrl(characterId, expression);
  const [failed, setFailed] = useState<boolean>(() => isImageFailed(characterId, expression));

  useEffect(() => {
    setFailed(isImageFailed(characterId, expression));
  }, [characterId, expression, primaryUrl]);

  const useFallback = !primaryUrl || failed;
  const imgSrc = useFallback ? getFallbackSvgDataUri(characterId, expression) : primaryUrl;
  const isChild = isChildCharacter(characterId);
  const borderWidth = Math.max(2, Math.round(size * 0.065));
  const label = alt ?? `${meta.name} (${expression})`;

  const headContent = (
    <div
      className="relative rounded-full flex items-center justify-center overflow-hidden shrink-0 select-none"
      style={{
        width: size,
        height: size,
        border: `${borderWidth}px solid #ffffff`,
        boxShadow: `0 6px 14px rgba(15, 23, 42, 0.25), 0 0 0 2px ${meta.primaryColor}`,
        background: `linear-gradient(145deg, ${meta.primaryColor}, ${meta.secondaryColor})`,
      }}
    >
      <img
        src={imgSrc}
        alt={label}
        draggable={false}
        onError={() => {
          if (!useFallback) setFailed(true);
        }}
        className="w-full h-full object-cover"
        style={{
          objectPosition: isChild ? 'center 25%' : 'center center',
        }}
      />
    </div>
  );

  if (!showBody) {
    return (
      <div
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        {headContent}
      </div>
    );
  }

  const bodyW = Math.round(size * 0.72);
  const bodyH = Math.round(size * 0.48);

  return (
    <div
      className={`inline-flex flex-col items-center justify-start shrink-0 select-none ${className}`}
      style={{ width: size }}
    >
      <div className="relative z-10">{headContent}</div>
      <svg
        width={bodyW}
        height={bodyH}
        viewBox="0 0 72 48"
        style={{ marginTop: -Math.round(size * 0.12) }}
        aria-hidden="true"
      >
        {/* Bracinhos */}
        <rect
          x="6"
          y="10"
          width="12"
          height="20"
          rx="6"
          transform="rotate(24 12 10)"
          fill={meta.primaryColor}
          stroke="#ffffff"
          strokeWidth="3"
        />
        <rect
          x="54"
          y="10"
          width="12"
          height="20"
          rx="6"
          transform="rotate(-24 60 10)"
          fill={meta.primaryColor}
          stroke="#ffffff"
          strokeWidth="3"
        />
        {/* Perninhas */}
        <rect
          x="20"
          y="28"
          width="13"
          height="16"
          rx="5"
          fill={meta.secondaryColor}
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        <rect
          x="39"
          y="28"
          width="13"
          height="16"
          rx="5"
          fill={meta.secondaryColor}
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        {/* Tênis */}
        <ellipse cx="26" cy="44" rx="8" ry="4" fill={meta.accentColor} stroke="#fff" strokeWidth="1.5" />
        <ellipse cx="46" cy="44" rx="8" ry="4" fill={meta.accentColor} stroke="#fff" strokeWidth="1.5" />
        {/* Tronco */}
        <rect
          x="16"
          y="6"
          width="40"
          height="26"
          rx="10"
          fill={meta.primaryColor}
          stroke="#ffffff"
          strokeWidth="3.5"
        />
        <text
          x="36"
          y="24"
          textAnchor="middle"
          fontSize="14"
          fontWeight="800"
          fill="#ffffff"
          fontFamily="Fredoka, sans-serif"
        >
          {characterId === 'cr7' ? '7' : meta.emoji}
        </text>
      </svg>
    </div>
  );
};

export default CharacterAvatar;
