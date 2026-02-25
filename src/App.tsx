import { useState } from 'react';
import { useTxtParser } from './hooks/useTxtParser';
import { PaperPage } from './components/PaperPage';
import type { Chapter } from './types/book';

function App() {
  const { parseTxt, isParsing, error } = useTxtParser();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [isReading, setIsReading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsedChapters = await parseTxt(file);
      setChapters(parsedChapters);
      setCurrentChapterIndex(0);
      setIsReading(true);
    } catch (err) {
      console.error(err);
      alert('解析失败: ' + err);
    }
  };

  if (isReading && chapters.length > 0) {
    const chapter = chapters[currentChapterIndex];
    return (
      <>
        {/* 简单的章节导航覆盖层 (鼠标悬停顶部显示，这里简化为固定按钮) */}
        <div className="fixed top-0 left-0 right-0 h-12 z-50 flex justify-between items-center px-4 opacity-0 hover:opacity-100 transition-opacity bg-gradient-to-b from-black/20 to-transparent pointer-events-none hover:pointer-events-auto">
             <div className="pointer-events-auto flex gap-4 w-full justify-between items-center">
                <button onClick={() => setIsReading(false)} className="bg-white/90 px-3 py-1 rounded shadow text-sm cursor-pointer">返回书架</button>
                <div className="text-white text-sm font-bold drop-shadow-md select-none">{chapter.title}</div>
                <div className="w-20"></div> {/* Spacer */}
             </div>
        </div>
        
        <PaperPage 
            content={chapter.content} 
            onPrevChapter={() => {
                if (currentChapterIndex > 0) setCurrentChapterIndex(c => c - 1);
            }}
            onNextChapter={() => {
                if (currentChapterIndex < chapters.length - 1) setCurrentChapterIndex(c => c + 1);
            }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-8 font-serif text-stone-800">
      <div className="max-w-md w-full text-center space-y-8">
        <h1 className="text-4xl font-bold tracking-tight text-stone-900">Leafread</h1>
        <p className="text-lg text-stone-600">沉浸式阅读体验，回归纸质书的温暖。</p>
        
        <div className="bg-white p-8 rounded-xl shadow-xl border border-stone-200">
            <label className="block mb-4 text-sm font-medium text-stone-700">
              选择本地 TXT 文件开始阅读
            </label>
            <input 
              type="file" 
              accept=".txt"
              onChange={handleFileUpload}
              className="block w-full text-sm text-stone-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-stone-100 file:text-stone-700
                hover:file:bg-stone-200
                cursor-pointer
              "
            />
            
            {isParsing && (
                <div className="mt-4 flex items-center justify-center text-stone-500 animate-pulse">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-stone-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    正在解析大文件...
                </div>
            )}
            
            {error && (
                <div className="mt-4 text-red-500 text-sm">
                    {error}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}

export default App;
