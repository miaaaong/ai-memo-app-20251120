import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'
import { Memo, MemoFormData } from '@/types/memo'
import { generateTags } from '@/lib/tagGenerator'

// Helper function to convert DB row to Memo type
function dbRowToMemo(row: any): Memo {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags || [],
    summary: row.summary || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// GET /api/memos - Get all memos
export async function GET(request: NextRequest) {
  try {
    const { data, error } = await supabaseServer
      .from('memos')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching memos:', error)
      return NextResponse.json({ error: 'Failed to fetch memos' }, { status: 500 })
    }

    const memos = (data || []).map(dbRowToMemo)
    return NextResponse.json(memos)
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/memos - Create a new memo
export async function POST(request: NextRequest) {
  try {
    const body: MemoFormData = await request.json()
    const { title, content, category, tags, autoGenerateTags } = body

    // Validation
    if (!title || !content || !category) {
      return NextResponse.json(
        { error: 'Title, content, and category are required' },
        { status: 400 }
      )
    }

    // 자동 태그 생성이 활성화된 경우 태그 생성
    let finalTags = tags || []
    if (autoGenerateTags) {
      try {
        const generatedTags = await generateTags(title, content)
        finalTags = generatedTags
      } catch (tagError) {
        console.error('Error generating tags:', tagError)
        // 태그 생성 실패 시 수동 태그를 사용하거나 빈 배열 유지
        // 사용자에게 명확한 오류를 반환하지 않고 계속 진행
        // (폴백: 수동 태그가 있으면 사용, 없으면 빈 배열)
        if (tags && tags.length > 0) {
          finalTags = tags
        }
      }
    }

    const { data, error } = await supabaseServer
      .from('memos')
      .insert({
        title,
        content,
        category,
        tags: finalTags,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating memo:', error)
      return NextResponse.json({ error: 'Failed to create memo' }, { status: 500 })
    }

    const memo = dbRowToMemo(data)
    return NextResponse.json(memo, { status: 201 })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

