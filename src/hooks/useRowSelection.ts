import { useState, useCallback, useMemo } from 'react';

export function useRowSelection<T extends { id: string }>() {
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());

  const toggleRow = useCallback((id: string) => {
    setSelectedRowIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  const toggleAllRows = useCallback((ids: string[], isAllSelected: boolean) => {
    setSelectedRowIds(prev => {
      if (isAllSelected) {
        // ถ้าทั้งหมดถูกเลือกอยู่แล้ว และกดซ้ำ => ยกเลิกทั้งหมด
        return new Set();
      } else {
        // เลือกทั้งหมดที่อยู่ในหน้าปัจจุบัน
        return new Set(ids);
      }
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedRowIds(new Set());
  }, []);

  const getIsSelected = useCallback((id: string) => selectedRowIds.has(id), [selectedRowIds]);

  const isAllRowsSelected = useCallback((ids: string[]) => {
    if (ids.length === 0) return false;
    return ids.every(id => selectedRowIds.has(id));
  }, [selectedRowIds]);

  const selectedCount = useMemo(() => selectedRowIds.size, [selectedRowIds]);

  return {
    selectedRowIds,
    selectedCount,
    toggleRow,
    toggleAllRows,
    clearSelection,
    getIsSelected,
    isAllRowsSelected,
  };
}