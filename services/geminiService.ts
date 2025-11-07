
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// FIX: Use systemInstruction to define the persona for the model.
const systemInstruction = "Bạn là chuyên gia sáng tạo nội dung YouTube Short, phong cách nhẹ nhàng – thủ thỉ – sâu sắc – cảm xúc, chuyên viết về Phật pháp – chữa lành – mindfulness – đạo lý sống.";

export async function generateTopics(count: number, existingTopics: string[]): Promise<string[]> {
  try {
    // FIX: Removed the persona description from the prompt, as it's now in systemInstruction.
    let prompt = `Nhiệm vụ: Dựa trên yêu cầu, hãy tạo ra ${count} chủ đề video YouTube ngắn (5–10 từ). Mỗi chủ đề phải dựa trên một lời dạy hoặc tinh thần giáo lý của Đức Phật.

Tiêu chí cho từng chủ đề:
- Dễ chạm cảm xúc, gần gũi với đời sống.
- Gây tò mò hoặc gợi mở trong 3 giây đầu tiên.
- Mang thông điệp tích cực, chữa lành, giúp người xem cảm thấy bình an.

Định dạng đầu ra: Chỉ trả về một danh sách các chủ đề, mỗi chủ đề trên một dòng mới, không có số thứ tự hay gạch đầu dòng.
`;

    if (existingTopics.length > 0) {
        const topicsToAvoid = existingTopics.join('\n- ');
        prompt += `\n\nQuan trọng: Dưới đây là danh sách các chủ đề đã được tạo trước đó. Vui lòng tạo ra các chủ đề hoàn toàn MỚI và KHÁC BIỆT, không lặp lại ý tưởng từ danh sách này:\n- ${topicsToAvoid}`;
    }


    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      // FIX: Added config with systemInstruction.
      config: {
        systemInstruction,
      },
    });

    const text = response.text;
    return text.split('\n').filter(topic => topic.trim() !== '');
  } catch (error) {
    console.error("Error generating topics:", error);
    throw new Error("Không thể tạo chủ đề. Vui lòng thử lại.");
  }
}

export async function generateScriptForTopic(topic: string): Promise<{ script: string; hashtags: string[]; description: string }> {
  try {
    // FIX: Removed the persona description from the prompt, as it's now in systemInstruction.
    const prompt = `
Với chủ đề video YouTube Short sau đây: "${topic}"

Hãy viết một nội dung video hoàn chỉnh (khoảng 180–220 từ).

Nội dung kịch bản phải có 3 phần rõ ràng, được phân cách bằng các nhãn sau:
1️⃣ HOOK:
2️⃣ NỘI DUNG CHÍNH:
3️⃣ KẾT LUẬN CHỮA LÀNH:

Yêu cầu chi tiết:
- 1️⃣ HOOK: Gây chú ý, chạm cảm xúc (2–3 câu đầu).
- 2️⃣ NỘI DUNG CHÍNH: Giải thích lời Phật dạy, lồng ghép ví dụ hoặc câu chuyện đời thường một cách gần gũi.
- 3️⃣ KẾT LUẬN CHỮA LÀNH: Đưa ra thông điệp nhẹ nhàng, khơi gợi lòng thiện, kết thúc bằng lời kêu gọi tinh tế (ví dụ: "Hãy cùng nhau thực hành...", "Chúc bạn một ngày an yên.").
- Văn phong: Thủ thỉ, cảm xúc, dễ hiểu, không giáo điều.
- Câu ngắn, tự nhiên (10–15 từ mỗi câu) để dễ đọc voice-over.
- Giữ ngôn ngữ giàu hình ảnh, chạm cảm xúc.

Sau khi viết xong kịch bản, hãy tạo ra 5 hashtag phù hợp, đặt chúng trên một dòng duy nhất và bắt đầu bằng "HASHTAGS:". Ví dụ: HASHTAGS: #phatphap #chualanh #binhyen #thien #daoly

Cuối cùng, hãy viết một đoạn mô tả ngắn cho video (khoảng 3-4 câu). Bắt đầu bằng "MÔ TẢ:". Mô tả này cần tóm tắt nội dung video và chứa các từ khóa liên quan để giúp người xem dễ dàng tìm thấy video qua tìm kiếm.

Định dạng đầu ra: Bắt đầu câu trả lời ngay lập tức với "1️⃣ HOOK:". Không thêm bất kỳ lời giới thiệu, giải thích hay văn bản nào khác trước phần kịch bản. Phần hashtags và mô tả phải ở cuối cùng, theo đúng thứ tự.
`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      // FIX: Added config with systemInstruction.
      config: {
        systemInstruction,
      },
    });
    
    const text = response.text;
    const scriptAndRest = text.split('\nHASHTAGS:');
    const script = scriptAndRest[0].trim();
    
    const hashtagsAndDescription = (scriptAndRest.length > 1 ? scriptAndRest[1] : '').split('\nMÔ TẢ:');
    const hashtagsLine = hashtagsAndDescription[0].trim();
    const description = (hashtagsAndDescription.length > 1 ? hashtagsAndDescription[1] : '').trim();

    const hashtags = hashtagsLine.split(' ').filter(h => h.startsWith('#'));

    return { script, hashtags, description };
  } catch (error) {
    console.error(`Error generating script for topic "${topic}":`, error);
    throw new Error(`Không thể tạo kịch bản cho chủ đề: "${topic}".`);
  }
}

export async function generateThumbnailForTopic(topic: string): Promise<string> {
  try {
    const prompt = `Tạo một hình ảnh thumbnail cho video YouTube với chủ đề: '${topic}'. Độ phân giải 1080x1920 pixels (tỷ lệ 9:16, dọc). Phong cách: tối giản, giàu biểu tượng, thanh tịnh, liên quan đến chánh niệm và Phật pháp. Không chứa bất kỳ văn bản nào.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part && part.inlineData) {
      return part.inlineData.data; // This is the base64 string
    }
    return '';
  } catch (error) {
    console.error(`Error generating thumbnail for topic "${topic}":`, error);
    // Return empty string on error so the app doesn't crash
    return '';
  }
}
