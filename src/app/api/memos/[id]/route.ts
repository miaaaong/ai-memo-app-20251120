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

// GET /api/memos/[id] - Get a single memo
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { data, error } = await supabaseServer
      .from('memos')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Memo not found' }, { status: 404 })
      }
      console.error('Error fetching memo:', error)
      return NextResponse.json({ error: 'Failed to fetch memo' }, { status: 500 })
    }

    const memo = dbRowToMemo(data)
    return NextResponse.json(memo)
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PATCH /api/memos/[id] - Update a memo
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body: Partial<MemoFormData> = await request.json()
    const { title, content, category, tags, autoGenerateTags } = body

    // 자동 태그 생성이 활성화된 경우, 기존 메모 정보가 필요할 수 있으므로 먼저 조회
    let existingMemo: any = null
    if (autoGenerateTags && (!title || !content)) {
      const { data: existingData, error: fetchError } = await supabaseServer
        .from('memos')
        .select('title, content')
        .eq('id', id)
        .single()

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error('Error fetching existing memo:', fetchError)
      } else {
        existingMemo = existingData
      }
    }

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (content !== undefined) updateData.content = content
    if (category !== undefined) updateData.category = category

    // 자동 태그 생성이 활성화된 경우 태그 생성
    if (autoGenerateTags) {
      try {
        const finalTitle = title !== undefined ? title : existingMemo?.title || ''
        const finalContent = content !== undefined ? content : existingMemo?.content || ''
        const generatedTags = await generateTags(finalTitle, finalContent)
        updateData.tags = generatedTags
      } catch (tagError) {
        console.error('Error generating tags:', tagError)
        // 태그 생성 실패 시 수동 태그를 사용하거나 기존 태그 유지
        if (tags !== undefined) {
          updateData.tags = tags
        }
        // tags가 undefined면 기존 태그 유지 (업데이트하지 않음)
      }
    } else if (tags !== undefined) {
      // 자동 생성이 비활성화된 경우 수동 태그 사용
      updateData.tags = tags
    }

    const { data, error } = await supabaseServer
      .from('memos')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Memo not found' }, { status: 404 })
      }
      console.error('Error updating memo:', error)
      return NextResponse.json({ error: 'Failed to update memo' }, { status: 500 })
    }

    const memo = dbRowToMemo(data)
    return NextResponse.json(memo)
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/memos/[id] - Delete a memo
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { error } = await supabaseServer
      .from('memos')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting memo:', error)
      return NextResponse.json({ error: 'Failed to delete memo' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

