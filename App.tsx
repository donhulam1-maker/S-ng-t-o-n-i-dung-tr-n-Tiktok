
import React, { useState, useCallback, useEffect } from 'react';
import type { VideoContent, HistorySession } from './types';
import { generateTopics, generateScriptForTopic, generateThumbnailForTopic } from './services/geminiService';
import { getHistory, saveSession, clearHistory } from './services/historyService';
import ContentCard from './components/ContentCard';
import LoadingSpinner from './components/LoadingSpinner';
import { LotusIcon, SparklesIcon, HistoryIcon, TrashIcon } from './components/icons';

const App: React.FC = () => {
  const [numTopics, setNumTopics] = useState<number>(3);
  const [generatedContent, setGeneratedContent] = useState<VideoContent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistorySession[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleGenerateContent = useCallback(async () => {
    if (numTopics < 1 || numTopics > 10) {
      setError('Vui lòng chọn số lượng chủ đề từ 1 đến 10.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedContent([]);

    try {
      const existingTopics = history.flatMap(session => session.content.map(c => c.topic));
      const topics = await generateTopics(numTopics, existingTopics);
      
      const contentPromises = topics.map(topic => 
        Promise.all([
          generateScriptForTopic(topic),
          generateThumbnailForTopic(topic)
        ])
      );

      const contentResults = await Promise.all(contentPromises);

      const newContent: VideoContent[] = topics.map((topic, index) => {
        const [scriptResult, thumbnailBase64] = contentResults[index];
        return {
          id: new Date().getTime().toString() + index,
          topic,
          script: scriptResult.script,
          hashtags: scriptResult.hashtags,
          description: scriptResult.description,
          thumbnailUrl: thumbnailBase64 ? `data:image/png;base64,${thumbnailBase64}` : '',
        };
      });

      setGeneratedContent(newContent);
      const updatedHistory = saveSession(newContent);
      setHistory(updatedHistory);
    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, [numTopics, history]);

  const handleLoadSession = (session: HistorySession) => {
    setGeneratedContent(session.content);
  };

  const handleClearHistory = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử sáng tạo không?')) {
        clearHistory();
        setHistory([]);
        // Optionally clear the current view if it was from history
        // setGeneratedContent([]); 
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 p-4 sm:p-6 lg:p-8">
      <main className="max-w-7xl mx-auto">
        <header className="text-center py-8">
            <LotusIcon className="w-20 h-20 text-emerald-600 mx-auto mb-4 opacity-80"/>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-emerald-800">
            Sáng Tạo Nội Dung YouTube Short
          </h1>
          <p className="mt-4 text-lg text-stone-600 max-w-2xl mx-auto">
            Gieo mầm an lành và chữa lành qua những video ngắn sâu sắc, chạm đến trái tim.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-8">
          {/* --- LEFT COLUMN --- */}
          <aside className="lg:col-span-2 lg:sticky lg:top-8 h-fit space-y-6">
            <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-2xl shadow-sm p-6">
              <h2 className="text-2xl font-bold text-emerald-800 mb-6 text-center">
                Bảng điều khiển
              </h2>
              <div className="space-y-6">
                <div className="flex flex-col items-center">
                  <label htmlFor="num-topics" className="font-semibold text-stone-700 mb-2 text-lg">
                    Số lượng chủ đề
                  </label>
                  <input
                    type="number"
                    id="num-topics"
                    value={numTopics}
                    onChange={(e) => setNumTopics(parseInt(e.target.value, 10))}
                    min="1"
                    max="10"
                    className="w-32 text-center p-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition text-lg"
                    disabled={isLoading}
                  />
                </div>
                <button
                  onClick={handleGenerateContent}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg shadow-md hover:bg-emerald-700 transition-transform transform hover:scale-105 disabled:bg-stone-400 disabled:cursor-not-allowed disabled:scale-100 text-lg"
                >
                  <SparklesIcon className="w-6 h-6"/>
                  {isLoading ? 'Đang Sáng Tạo...' : 'Tạo Nội Dung'}
                </button>
              </div>
              {error && <p className="text-center text-red-600 mt-4">{error}</p>}
            </div>

            {/* History Section */}
            {history.length > 0 && (
                <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-2xl shadow-sm p-6">
                    <h3 className="flex items-center justify-center gap-2 text-xl font-bold text-emerald-800 mb-4">
                        <HistoryIcon className="w-6 h-6"/>
                        Lịch sử
                    </h3>
                    <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {history.map(session => (
                            <li key={session.id}>
                                <button 
                                    onClick={() => handleLoadSession(session)}
                                    className="w-full text-left p-2 rounded-lg hover:bg-emerald-50 text-stone-600 hover:text-emerald-800 transition-colors"
                                >
                                    {new Date(session.id).toLocaleString('vi-VN')} - {session.content.length} chủ đề
                                </button>
                            </li>
                        ))}
                    </ul>
                    <button 
                        onClick={handleClearHistory}
                        className="w-full flex items-center justify-center gap-2 mt-4 px-4 py-2 bg-stone-200 text-stone-600 font-semibold rounded-lg hover:bg-red-100 hover:text-red-700 transition-colors"
                    >
                        <TrashIcon className="w-4 h-4" />
                        Xóa Lịch sử
                    </button>
                </div>
            )}
          </aside>

          {/* --- RIGHT COLUMN --- */}
          <div className="lg:col-span-3">
            {isLoading && <LoadingSpinner />}

            {!isLoading && generatedContent.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-white/60 border-2 border-dashed border-stone-300 rounded-2xl p-8 text-center text-stone-500">
                <LotusIcon className="w-24 h-24 text-stone-300 mb-4"/>
                <h3 className="text-xl font-semibold mb-2 text-stone-600">Không gian sáng tạo của bạn</h3>
                <p>Nội dung được tạo sẽ xuất hiện ở đây. <br/> Bạn cũng có thể xem lại các nội dung đã tạo trong phần "Lịch sử".</p>
              </div>
            )}

            {generatedContent.length > 0 && (
              <section className="space-y-6">
                {generatedContent.map((content, index) => (
                  <ContentCard key={content.id} content={content} index={index} />
                ))}
              </section>
            )}
          </div>
        </div>
      </main>
      <footer className="text-center py-8 mt-12 text-stone-500">
        <p>Tạo ra với tâm niệm bình an & chánh niệm.</p>
      </footer>
    </div>
  );
};

export default App;