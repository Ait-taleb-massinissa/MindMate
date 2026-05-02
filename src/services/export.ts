import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { MoodEntry } from '../types';

function escapeCsv(value: any): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function entriesToCsv(entries: MoodEntry[]): string {
  const headers = ['date', 'mood', 'stress', 'tags', 'sleep_hours', 'sleep_quality', 'notes', 'ai_response'];
  const rows = entries.map(e => [
    new Date(e.created_at).toLocaleDateString(),
    e.mood,
    e.stress,
    (e.tags ?? []).join('|'),
    e.sleep_hours ?? '',
    e.sleep_quality ?? '',
    e.notes ?? '',
    (e.ai_response ?? '').replace(/\n/g, ' '),
  ].map(escapeCsv).join(','));
  return [headers.join(','), ...rows].join('\n');
}

export async function exportMoodData(entries: MoodEntry[]): Promise<void> {
  const csv = entriesToCsv(entries);
  const filename = `mindmate_export_${new Date().toISOString().split('T')[0]}.csv`;
  const filePath = `${FileSystem.documentDirectory}${filename}`;

  await FileSystem.writeAsStringAsync(filePath, csv, { encoding: FileSystem.EncodingType.UTF8 });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(filePath, {
      mimeType: 'text/csv',
      dialogTitle: 'Export your MindMate data',
      UTI: 'public.comma-separated-values-text',
    });
  }
}
