import { PipeTransform, Injectable } from '@nestjs/common';
import sanitizeHtml from 'sanitize-html';

@Injectable()
export class SanitizeHtmlPipe implements PipeTransform<unknown, unknown> {
  transform(value: unknown) {
    if (value && typeof value === 'object') {
      const obj = value as Record<string, unknown>;

      if ('text' in obj && typeof obj.text === 'string') {
        obj.text = sanitizeHtml(obj.text, {
          allowedTags: [],
          allowedAttributes: {},
        });
      }
    }
    return value;
  }
}
