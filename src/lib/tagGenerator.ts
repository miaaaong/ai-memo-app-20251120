import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

/**
 * 메모 내용을 기반으로 태그를 자동 생성합니다.
 * @param title 메모 제목
 * @param content 메모 내용
 * @returns 생성된 태그 배열 (최대 5개)
 */
export async function generateTags(
  title: string,
  content: string
): Promise<string[]> {
  // API 키 확인
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY가 설정되지 않았습니다.')
  }

  // 태그 생성을 위한 프롬프트 생성
  const prompt = `다음 메모의 내용을 분석하여 관련된 태그를 생성해주세요. 
태그는 메모의 주요 주제, 키워드, 카테고리를 나타내는 단어나 짧은 구문이어야 합니다.
태그는 쉼표로 구분하여 나열하고, 각 태그는 2-20자 이내의 한글, 영문, 숫자로만 구성해주세요.
최대 5개의 태그만 생성해주세요.

제목: ${title || '(제목 없음)'}

내용:
${content}

태그 (쉼표로 구분):`

  try {
    // Gemini 모델을 사용하여 태그 생성
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-001',
      contents: prompt,
      config: {
        maxOutputTokens: 100,
        temperature: 0.7,
      },
    })

    const tagsText = response.text || ''
    
    // 태그 파싱 및 후처리
    const tags = tagsText
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => {
        // 빈 문자열 제거
        if (!tag) return false
        // 2-20자 제한
        if (tag.length < 2 || tag.length > 20) return false
        // 한글, 영문, 숫자, 공백만 허용 (공백은 제거)
        return /^[가-힣a-zA-Z0-9\s]+$/.test(tag)
      })
      .map(tag => tag.replace(/\s+/g, '')) // 공백 제거
      .filter((tag, index, self) => self.indexOf(tag) === index) // 중복 제거
      .slice(0, 5) // 최대 5개로 제한

    return tags
  } catch (error) {
    console.error('태그 생성 오류:', error)
    throw new Error(
      `태그 생성 중 오류가 발생했습니다: ${
        error instanceof Error ? error.message : '알 수 없는 오류'
      }`
    )
  }
}

