import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'
import { supabaseServer } from '@/lib/supabaseServer'

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    // API 키 확인
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY가 설정되지 않았습니다.' },
        { status: 500 }
      )
    }

    // 요청 본문 파싱
    const body = await request.json()
    const { memoId, title, content } = body

    if (!content) {
      return NextResponse.json(
        { error: '메모 내용이 필요합니다.' },
        { status: 400 }
      )
    }

    if (!memoId) {
      return NextResponse.json(
        { error: '메모 ID가 필요합니다.' },
        { status: 400 }
      )
    }

    // 메모 요약을 위한 프롬프트 생성
    const prompt = `다음 메모를 간결하고 명확하게 요약해주세요. 주요 내용과 핵심 포인트를 2-3문장으로 정리해주세요.

제목: ${title || '(제목 없음)'}

내용:
${content}

요약:`

    // Gemini 모델을 사용하여 요약 생성
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-001',
      contents: prompt,
      config: {
        maxOutputTokens: 200,
        temperature: 0.7,
      },
    })

    const summary = response.text || '요약을 생성할 수 없습니다.'

    // 데이터베이스에 요약 저장
    const { error: updateError } = await supabaseServer
      .from('memos')
      .update({ summary })
      .eq('id', memoId)

    if (updateError) {
      console.error('Error saving summary to database:', updateError)
      // 요약 생성은 성공했지만 저장 실패 시에도 요약은 반환
    }

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('메모 요약 생성 오류:', error)
    return NextResponse.json(
      {
        error: '요약 생성 중 오류가 발생했습니다.',
        details: error instanceof Error ? error.message : '알 수 없는 오류',
      },
      { status: 500 }
    )
  }
}

