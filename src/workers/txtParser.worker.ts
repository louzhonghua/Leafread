// 简单的 TXT 解析 Worker
self.onmessage = async (e: MessageEvent) => {
    const { file } = e.data;
    
    try {
        const text = await file.text(); // 简单起见，直接读取全部文本 (生产环境应使用 FileReader 分片读取)
        const lines = text.split('\n');
        const chapters = [];
        let currentContent = '';
        let chapterCount = 0;
        
        // 简单正则匹配 "第X章"
        const chapterRegex = /^第[0-9一二三四五六七八九十百千]+[章回]/;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            // 如果行很短且匹配正则，或者是第一行，或者是每 500 行强制分页(如果没有章节)
            // 这里为了演示效果，使用简单的行数切分模拟长文本分页
            // 实际逻辑应该更复杂：检测真实章节 -> 如果没有，按字数切分
            
            const isChapterTitle = chapterRegex.test(line.trim()) && line.length < 50;
            
            if (isChapterTitle || (i > 0 && i % 200 === 0 && !currentContent.match(chapterRegex))) {
                 if (currentContent) {
                     chapters.push({
                         id: `chapter-${chapterCount}`,
                         index: chapterCount,
                         title: isChapterTitle ? line.trim() : `Section ${chapterCount + 1}`,
                         content: currentContent
                     });
                     chapterCount++;
                     currentContent = '';
                 }
            }
            currentContent += line + '\n';
        }
        
        // 剩余内容
        if (currentContent) {
            chapters.push({
                id: `chapter-${chapterCount}`,
                index: chapterCount,
                title: `End`,
                content: currentContent
            });
        }

        self.postMessage({ type: 'SUCCESS', payload: chapters });

    } catch (error) {
        self.postMessage({ type: 'ERROR', payload: String(error) });
    }
};
