import { Memo } from '@/types/memo'
import { localStorageUtils } from './localStorage'

/**
 * 로컬스토리지의 메모 데이터를 Supabase로 마이그레이션하는 유틸리티
 * 이 함수는 일회성으로 실행되며, 성공 시 로컬스토리지 데이터를 정리합니다.
 */
export async function migrateLocalToSupabase(): Promise<{
  success: boolean
  migrated: number
  errors: string[]
}> {
  const errors: string[] = []
  let migrated = 0

  try {
    // 로컬스토리지에서 메모 가져오기
    const localMemos = localStorageUtils.getMemos()

    if (localMemos.length === 0) {
      return { success: true, migrated: 0, errors: [] }
    }

    // 각 메모를 Supabase로 업로드
    for (const memo of localMemos) {
      try {
        const response = await fetch('/api/memos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: memo.title,
            content: memo.content,
            category: memo.category,
            tags: memo.tags,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          errors.push(`Failed to migrate memo "${memo.title}": ${errorData.error || 'Unknown error'}`)
          continue
        }

        migrated++
      } catch (error) {
        errors.push(`Failed to migrate memo "${memo.title}": ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    // 모든 메모가 성공적으로 마이그레이션된 경우에만 로컬스토리지 정리
    if (migrated === localMemos.length && errors.length === 0) {
      localStorageUtils.clearMemos()
      console.log('Local storage data cleared after successful migration')
    }

    return {
      success: errors.length === 0,
      migrated,
      errors,
    }
  } catch (error) {
    errors.push(`Migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    return {
      success: false,
      migrated,
      errors,
    }
  }
}

/**
 * 마이그레이션이 필요한지 확인 (로컬스토리지에 데이터가 있는지 확인)
 */
export function needsMigration(): boolean {
  if (typeof window === 'undefined') return false
  const localMemos = localStorageUtils.getMemos()
  return localMemos.length > 0
}

