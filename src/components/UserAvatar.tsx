import React, { useMemo } from 'react';
import { buildChibiSvg, parseChibi } from '../lib/chibiAvatar.ts';

interface UserAvatarProps {
  avatarUrl: string | null | undefined;
  name: string;
  size?: number;
  className?: string;
}

/** Shows a chibi avatar, an uploaded photo, or the first letter of the name. */
export const UserAvatar: React.FC<UserAvatarProps> = ({ avatarUrl, name, size = 40, className = '' }) => {
  const chibi = useMemo(() => parseChibi(avatarUrl), [avatarUrl]);
  const svg = useMemo(() => (chibi ? buildChibiSvg(chibi) : ''), [chibi]);
  const box = { width: size, height: size };
  const base = `shrink-0 overflow-hidden rounded-2xl ${className}`;

  if (chibi) {
    return (
      <div
        className={base}
        style={box}
        aria-label={`${name} avatar`}
        dangerouslySetInnerHTML={{ __html: svg.replace('<svg ', '<svg width="100%" height="100%" ') }}
      />
    );
  }

  if (avatarUrl && avatarUrl.startsWith('data:image/')) {
    return <img src={avatarUrl} alt={`${name} profile`} className={`${base} object-cover`} style={box} />;
  }

  return (
    <div
      className={`${base} bg-[#173B75] text-white flex items-center justify-center font-display font-bold`}
      style={{ ...box, fontSize: Math.max(12, Math.round(size * 0.4)) }}
      aria-label={`${name} avatar`}
    >
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
};
