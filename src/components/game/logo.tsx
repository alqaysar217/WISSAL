'use client';

import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

const Logo = ({ className }: { className?: string }) => {
  const { logo } = placeholderImages;
  return (
    <Image
      src={logo.src}
      alt="Gamers' Night Challenge Logo"
      width={logo.width}
      height={logo.height}
      className={className}
      data-ai-hint={logo.hint}
    />
  );
};

export default Logo;
