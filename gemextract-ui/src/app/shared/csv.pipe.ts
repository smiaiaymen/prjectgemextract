import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'csv',
  standalone: true,
  pure: true,
})
export class CsvPipe implements PipeTransform {
  transform(value: string | string[] | null | undefined): string[] {
    if (!value) return [];
    if (Array.isArray(value)) return value.map(v => (v ?? '').toString().trim()).filter(Boolean);
    return value
      .split(/[;,]/)                // support comma or semicolon
      .map(s => s.trim())
      .filter(Boolean);
  }
}
