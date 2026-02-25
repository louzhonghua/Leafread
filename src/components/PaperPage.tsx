import React, { useEffect, useRef, useState } from 'react';

interface PaperPageProps {
  content: string;
  fontSize?: number;
  theme?: 'light' | 'sepia' | 'dark';
  onPrevChapter?: () => void;
  onNextChapter?: () => void;
}

const THEME_STYLES = {
  light: {
    bg: 'bg-[#fdfbf7]',
    text: 'text-gray-900',
    texture: 'opacity-50',
  },
  sepia: {
    bg: 'bg-[#f4ecd8]',
    text: 'text-[#5b4636]',
    texture: 'opacity-80',
  },
  dark: {
    bg: 'bg-[#1a1a1a]',
    text: 'text-[#a9a9a9]',
    texture: 'opacity-10',
  },
};

export const PaperPage: React.FC<PaperPageProps> = ({
  content,
  fontSize = 18,
  theme = 'sepia',
  onPrevChapter,
  onNextChapter,
}) => {
  const currentTheme = THEME_STYLES[theme];
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // 计算总页数：通过 scrollWidth / clientWidth
  useEffect(() => {
    if (containerRef.current) {
        // 等待渲染完成
        const { scrollWidth, clientWidth } = containerRef.current;
        // 稍微加一点冗余以防计算误差
        setTotalPages(Math.ceil(scrollWidth / (clientWidth + 1)) || 1);
        setCurrentPage(0); // 重置到第一页
    }
  }, [content, fontSize]);

  const handlePrev = () => {
      if (currentPage > 0) {
          setCurrentPage(p => p - 1);
      } else {
          onPrevChapter?.();
      }
  };

  const handleNext = () => {
      if (currentPage < totalPages - 1) {
          setCurrentPage(p => p + 1);
      } else {
          onNextChapter?.();
      }
  };
  
  // 键盘翻页支持
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'ArrowLeft') handlePrev();
          if (e.key === 'ArrowRight') handleNext();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalPages]);

  return (
    <div
      className={`relative w-screen h-screen overflow-hidden transition-colors duration-500 ease-in-out ${currentTheme.bg}`}
    >
      {/* 纹理层 */}
      <div 
        className={`absolute inset-0 pointer-events-none mix-blend-multiply ${currentTheme.texture}`}
        style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E")`
        }} 
      />

      {/* 内容排版层 */}
      <div 
        className="relative w-full h-full flex transition-transform duration-300 ease-out"
        style={{
             // 核心翻页逻辑：移动整个容器
             transform: `translateX(-${currentPage * 100}vw)`
        }}
      >
          <div
            ref={containerRef}
            className={`prose max-w-none h-full px-12 py-10 box-border ${currentTheme.text}`}
            style={{
              fontSize: `${fontSize}px`,
              fontFamily: '"Merriweather", "Georgia", serif',
              lineHeight: 1.8,
              textAlign: 'justify',
              
              // CSS Columns 分页
              columnWidth: 'calc(100vw - 6rem)', // 视口宽度减去 padding
              columnGap: '6rem',
              height: 'calc(100vh - 5rem)',
              width: '100%', // 这里很重要，让容器去撑开宽度
              
              textIndent: '2em',
              whiteSpace: 'pre-wrap' // 保留换行
            }}
          >
            {content}
          </div>
      </div>
      
      {/* 页码指示器 */}
      <div className="absolute bottom-4 right-8 text-xs opacity-50 font-serif z-10">
        Page {currentPage + 1} / {totalPages}
      </div>

      {/* 左右点击区域 (隐形按钮) */}
      <div className="absolute inset-y-0 left-0 w-24 cursor-pointer z-20 hover:bg-black/5 transition-colors" onClick={handlePrev} title="上一页" />
      <div className="absolute inset-y-0 right-0 w-24 cursor-pointer z-20 hover:bg-black/5 transition-colors" onClick={handleNext} title="下一页" />
    </div>
  );
};
